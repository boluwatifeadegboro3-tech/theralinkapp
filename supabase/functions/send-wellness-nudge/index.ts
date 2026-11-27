import "../_shared/admin-only-delivery.ts";
// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { encode as _b64u } from "https://deno.land/std@0.168.0/encoding/base64url.ts";
const base64UrlEncode = (d: string | Uint8Array | ArrayBuffer) => _b64u(d as any);
import { isAllowedPushEndpoint } from "../_shared/push.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const NUDGE_CONFIG: Record<string, {
  prefColumn: string;
  title: string;
  body: string;
  url: string;
  tag: string;
}> = {
  morning: {
    prefColumn: "morning_stabilization_enabled",
    title: "🌅 Morning Stabilization",
    body: "Before today gets loud. take 60 seconds to stabilize.",
    url: "/emergency-calm?start=breathing",
    tag: "wellness-morning",
  },
  midday: {
    prefColumn: "midday_reset_enabled",
    title: "☀️ Midday Reset",
    body: "Quick reset before the afternoon takes over.",
    url: "/emergency-calm?start=breathing",
    tag: "wellness-midday",
  },
  night: {
    prefColumn: "night_intercept_enabled",
    title: "🌙 Night Spiral Intercept",
    body: "Before your thoughts start looping. stabilize.",
    url: "/emergency-calm?start=grounding",
    tag: "wellness-night",
  },
};

// --- Web Push helpers (same as send-daily-quote) ---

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

async function sendPushNotification(
  subscription: { endpoint: string; p256dh: string; auth: string },
  payload: object,
  vapidSubject: string,
  publicKeyRaw: Uint8Array,
  privateKey: CryptoKey,
): Promise<{ success: boolean; status: number }> {
  if (!isAllowedPushEndpoint(subscription.endpoint)) {
    // Not a recognised browser push service: never contact it, and report it
    // as gone so the stored subscription is cleaned up.
    return { success: false, status: 410 };
  }
  const { authorization } = await createVapidAuthHeader(
    subscription.endpoint, vapidSubject, publicKeyRaw, privateKey
  );

  const response = await fetch(subscription.endpoint, {
    method: "POST",
    headers: {
      "Authorization": authorization,
      "Content-Type": "application/json",
      "TTL": "86400",
    },
    body: JSON.stringify(payload),
  });

  return { success: response.ok, status: response.status };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Authorization: require CRON_SECRET header or service-role bearer
  const _cronSecret = Deno.env.get("CRON_SECRET");
  const _provided = req.headers.get("x-cron-secret");
  const _authHeader = req.headers.get("Authorization") || "";
  const _serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const _isCron = _cronSecret && _provided === _cronSecret;
  const _isService = _serviceKey && _authHeader === `Bearer ${_serviceKey}`;
  if (!_isCron && !_isService) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }


  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const vapidPublicKey = Deno.env.get("VAPID_PUBLIC_KEY")!;
    const vapidPrivateKey = Deno.env.get("VAPID_PRIVATE_KEY")!;
    const vapidSubject = Deno.env.get("VAPID_SUBJECT") || "mailto:support@theralinkapp.lovable.app";

    // Parse nudge type from body or query
    let nudgeType = "morning";
    try {
      const body = await req.json();
      nudgeType = body.type || "morning";
    } catch {
      const url = new URL(req.url);
      nudgeType = url.searchParams.get("type") || "morning";
    }

    const config = NUDGE_CONFIG[nudgeType];
    if (!config) {
      return new Response(
        JSON.stringify({ error: `Unknown nudge type: ${nudgeType}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Starting wellness nudge: ${nudgeType}`);

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { privateKey, publicKeyRaw } = await importVapidKeys(vapidPublicKey, vapidPrivateKey);

    // Get users who have this nudge enabled and have push subscriptions
    const { data: prefs, error: prefsError } = await supabase
      .from("user_preferences")
      .select("user_id")
      .eq(config.prefColumn, true);

    if (prefsError) {
      console.error("Error fetching preferences:", prefsError);
      throw prefsError;
    }

    const userIds = (prefs || []).map((p: { user_id: string }) => p.user_id);
    if (userIds.length === 0) {
      console.log("No users opted in for this nudge");
      return new Response(
        JSON.stringify({ success: true, sent: 0, message: "No opted-in users" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch push subscriptions for these users
    const { data: subscriptions } = await supabase
      .from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth")
      .in("user_id", userIds);

    let pushCount = 0;
    let staleCount = 0;

    for (const sub of subscriptions || []) {
      try {
        const result = await sendPushNotification(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          {
            title: config.title,
            body: config.body,
            icon: "/favicon.ico",
            tag: config.tag,
            url: config.url,
          },
          vapidSubject,
          publicKeyRaw,
          privateKey,
        );

        if (result.success) {
          pushCount++;
        } else if (result.status === 404 || result.status === 410) {
          console.log(`Removing stale subscription ${sub.id}`);
          await supabase.from("push_subscriptions").delete().eq("id", sub.id);
          staleCount++;
        } else {
          console.error(`Push failed for sub ${sub.id}: status ${result.status}`);
        }
      } catch (pushErr) {
        console.error(`Push error for sub ${sub.id}:`, pushErr);
      }
    }

    // Also record an in-app notification for every opted-in user, same as
    // the daily/weekly reminders do — send-notification-emails then emails
    // it to anyone with email_all_notifications on, so these nudges reach
    // people without a push subscription too.
    const { error: notifyError } = await supabase.from("notifications").insert(
      userIds.map((userId: string) => ({
        user_id: userId,
        kind: "wellness_nudge",
        title: config.title,
        body: config.body,
        route: config.url,
      })),
    );
    if (notifyError) console.error("wellness nudge notification insert failed:", notifyError);

    console.log(`Nudge ${nudgeType} complete. Pushed: ${pushCount}, Stale removed: ${staleCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        type: nudgeType,
        pushed: pushCount,
        staleRemoved: staleCount,
        eligibleUsers: userIds.length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Wellness nudge error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
