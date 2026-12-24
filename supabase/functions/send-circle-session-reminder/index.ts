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

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { privateKey, publicKeyRaw } = await importVapidKeys(vapidPublicKey, vapidPrivateKey);

    console.log("Starting circle session reminder check...");

    // Get today's day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const dayOfWeek = today.getUTCDay();

    // Find circles that meet today
    const { data: circles, error: circlesError } = await supabase
      .from('circles')
      .select('id, title, start_time, timezone')
      .eq('day_of_week', dayOfWeek);

    if (circlesError) throw circlesError;

    if (!circles || circles.length === 0) {
      console.log("No circles meeting today");
      return new Response(
        JSON.stringify({ success: true, reminded: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Found ${circles.length} circles meeting today`);

    let pushCount = 0;
    let staleCount = 0;
    let membersReminded = 0;

    for (const circle of circles) {
      // Get active members for this circle
      const { data: members } = await supabase
        .from('circle_members')
        .select('id, user_id, last_session_reminder')
        .eq('circle_id', circle.id)
        .eq('status', 'active');

      if (!members || members.length === 0) continue;

      // Filter out members already reminded today
      const eligibleMembers = members.filter(m => {
        if (!m.last_session_reminder) return true;
        return m.last_session_reminder.split('T')[0] !== todayStr;
      });

      if (eligibleMembers.length === 0) continue;

      const memberUserIds = eligibleMembers.map(m => m.user_id);

      // Settings > Notifications > "Circle Session Reminders" (email_circle_reminders)
      // was never read here — every active member got reminded regardless of
      // this toggle. Default is true (set at column creation), so a missing
      // row still means "enabled"; only an explicit false opts a member out.
      const { data: prefRows } = await supabase
        .from('user_preferences')
        .select('user_id, email_circle_reminders')
        .in('user_id', memberUserIds);
      const optedOut = new Set(
        (prefRows || []).filter((p) => p.email_circle_reminders === false).map((p) => p.user_id),
      );
      const remindableMembers = eligibleMembers.filter((m) => !optedOut.has(m.user_id));
      if (remindableMembers.length === 0) continue;
      const remindableUserIds = remindableMembers.map(m => m.user_id);

      // Get push subscriptions
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('id, user_id, endpoint, p256dh, auth')
        .in('user_id', remindableUserIds);

      const timeStr = circle.start_time
        ? ` at ${circle.start_time}`
        : "";

      for (const sub of subscriptions || []) {
        try {
          const result = await sendPushNotification(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            {
              title: "Circle Session Today",
              body: `Your circle "${circle.title}" meets today${timeStr}.`,
              icon: "/favicon.ico",
              tag: `circle-session-${circle.id}`,
              url: "/circles",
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

      // Also write an in-app notification for each remindable member — this
      // is what lets send-notification-emails pick it up and email it (the
      // push loop above only reaches members with a browser subscription;
      // without this insert, nobody ever got this reminder by email).
      const { error: notifyError } = await supabase.from('notifications').insert(
        remindableMembers.map((m) => ({
          user_id: m.user_id,
          kind: 'circle_session_reminder',
          title: 'Circle session today',
          body: `Your circle "${circle.title}" meets today${timeStr}.`,
          route: '/circles',
        })),
      );
      if (notifyError) console.error('circle reminder notification insert failed:', notifyError);

      // Update last_session_reminder for remindable members
      const remindableMemberIds = remindableMembers.map(m => m.id);
      await supabase
        .from('circle_members')
        .update({ last_session_reminder: new Date().toISOString() })
        .in('id', remindableMemberIds);

      membersReminded += remindableMembers.length;
    }

    console.log(`Circle session reminder complete. Members: ${membersReminded}, Push: ${pushCount}, Stale: ${staleCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        circlesFound: circles.length,
        membersReminded,
        pushSent: pushCount,
        staleRemoved: staleCount,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in circle session reminder:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
