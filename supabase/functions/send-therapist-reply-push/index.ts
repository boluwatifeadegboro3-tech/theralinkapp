import "../_shared/admin-only-delivery.ts";
// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { base64UrlEncode, createWebPushSender, type PushSender } from "../_shared/push.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// --- Web Push helpers ---

async function importVapidKeys(publicKeyB64: string, privateKeyB64: string) {
  const padding = '='.repeat((4 - (publicKeyB64.length % 4)) % 4);
  const b64 = (publicKeyB64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawPublic = Uint8Array.from(atob(b64), c => c.charCodeAt(0));

  const privateKey = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC", crv: "P-256",
      x: base64UrlEncode(rawPublic.slice(1, 33)),
      y: base64UrlEncode(rawPublic.slice(33, 65)),
      d: privateKeyB64,
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );

  return { privateKey, publicKeyRaw: rawPublic };
}

async function createVapidAuthHeader(
  endpoint: string,
  subject: string,
  publicKeyRaw: Uint8Array,
  privateKey: CryptoKey,
) {
  const audience = new URL(endpoint).origin;
  const now = Math.floor(Date.now() / 1000);

  const header = { typ: "JWT", alg: "ES256" };
  const payload = { aud: audience, exp: now + 12 * 3600, sub: subject };

  const encoder = new TextEncoder();
  const headerB64 = base64UrlEncode(encoder.encode(JSON.stringify(header)));
  const payloadB64 = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const unsignedToken = `${headerB64}.${payloadB64}`;

  const signature = await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    privateKey,
    encoder.encode(unsignedToken),
  );

  const sigBytes = new Uint8Array(signature);
  let r: Uint8Array, s: Uint8Array;

  if (sigBytes.length === 64) {
    r = sigBytes.slice(0, 32);
    s = sigBytes.slice(32, 64);
  } else {
    const rLen = sigBytes[3];
    const rStart = 4;
    const rBytes = sigBytes.slice(rStart, rStart + rLen);
    const sLen = sigBytes[rStart + rLen + 1];
    const sBytes = sigBytes.slice(rStart + rLen + 2, rStart + rLen + 2 + sLen);
    r = rBytes.length > 32 ? rBytes.slice(rBytes.length - 32) : new Uint8Array([...new Array(32 - rBytes.length).fill(0), ...rBytes]);
    s = sBytes.length > 32 ? sBytes.slice(sBytes.length - 32) : new Uint8Array([...new Array(32 - sBytes.length).fill(0), ...sBytes]);
  }

  const rawSig = new Uint8Array(64);
  rawSig.set(r, 0);
  rawSig.set(s, 32);

  const jwt = `${unsignedToken}.${base64UrlEncode(rawSig)}`;
  const vapidKey = base64UrlEncode(publicKeyRaw);

  return { authorization: `vapid t=${jwt}, k=${vapidKey}` };
}

// Sends through the shared, encrypted Web Push sender (_shared/push.ts).
// The VAPID arguments are kept so the call sites below stay unchanged.
async function sendPushNotification(
  subscription: { endpoint: string; p256dh: string; auth: string },
  payload: object,
  _vapidSubject?: string,
  _publicKeyRaw?: Uint8Array,
  _privateKey?: CryptoKey,
): Promise<{ success: boolean; status: number }> {
  sharedPushSender ??= createWebPushSender();
  const sender = await sharedPushSender;
  const p = payload as Record<string, string>;
  const result = await sender.deliver(
    { id: '', user_id: '', ...subscription },
    { title: p.title ?? 'Theralink', body: p.body ?? '', url: p.url ?? '/dashboard', tag: p.tag ?? 'theralink', icon: p.icon },
  );
  return { success: result.success, status: result.stale ? 410 : result.status };
}
let sharedPushSender: Promise<PushSender> | null = null;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const cronSecret = Deno.env.get("CRON_SECRET");
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY")!;
    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY")!;
    const vapidSubject = Deno.env.get("VAPID_SUBJECT") || "mailto:support@theralinkapp.lovable.app";

    // Service-role / cron only. this function bypasses RLS to deliver pushes.
    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
    if (!token || (token !== supabaseKey && (!cronSecret || token !== cronSecret))) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { user_id, title, body, url } = await req.json();

    if (!user_id) {
      return new Response(
        JSON.stringify({ error: "user_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { privateKey, publicKeyRaw } = await importVapidKeys(vapidPublicKey, vapidPrivateKey);

    // Get push subscriptions for the target user
    const { data: subscriptions } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', user_id);

    if (!subscriptions || subscriptions.length === 0) {
      return new Response(
        JSON.stringify({ success: true, pushed: 0, message: "No push subscriptions" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let pushCount = 0;
    let staleCount = 0;

    for (const sub of subscriptions) {
      try {
        const result = await sendPushNotification(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          {
            title: title || "New Message from Your Therapist",
            body: body || "Your therapist sent you a message.",
            icon: "/favicon.ico",
            tag: "therapist-message",
            url: url || "/dashboard",
          },
          vapidSubject,
          publicKeyRaw,
          privateKey,
        );

        if (result.success) {
          pushCount++;
        } else if (result.status === 404 || result.status === 410) {
          console.log(`Removing stale subscription ${sub.id}`);
          await supabase.from('push_subscriptions').delete().eq('id', sub.id);
          staleCount++;
        } else {
          console.error(`Push failed for sub ${sub.id}: status ${result.status}`);
        }
      } catch (pushErr) {
        console.error(`Push error for sub ${sub.id}:`, pushErr);
      }
    }

    console.log(`Therapist reply push: ${pushCount} sent, ${staleCount} stale removed`);

    return new Response(
      JSON.stringify({ success: true, pushed: pushCount, staleRemoved: staleCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in therapist reply push:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
