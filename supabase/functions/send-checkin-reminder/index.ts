// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { encode as base64UrlEncode } from "https://deno.land/std@0.168.0/encoding/base64url.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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

    console.log("Starting daily check-in reminder...");

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { privateKey, publicKeyRaw } = await importVapidKeys(vapidPublicKey, vapidPrivateKey);

    // Get users who have check-in reminders enabled
    const { data: prefs, error: prefsError } = await supabase
      .from("user_preferences")
      .select("user_id")
      .eq("checkin_reminder_enabled", true);

    if (prefsError) {
      console.error("Error fetching preferences:", prefsError);
      throw prefsError;
    }

    let allUserIds = (prefs || []).map((p: { user_id: string }) => p.user_id);

    // Respect each person's preferred nudge time (profiles.preferred_nudge_time)
    // in their own timezone. Cron runs hourly; we only nudge inside their window.
    const NUDGE_HOUR: Record<string, number> = { morning: 9, lunchtime: 13, evening: 19 };
    if (allUserIds.length > 0) {
      const { data: nudgeProfiles } = await supabase
        .from("profiles")
        .select("id, preferred_nudge_time, timezone")
        .in("id", allUserIds);

      const byId = new Map(
        (nudgeProfiles || []).map((p: any) => [p.id, p]),
      );

      allUserIds = allUserIds.filter((id: string) => {
        const p: any = byId.get(id);
        const pref = (p?.preferred_nudge_time as string) || "morning";
        if (pref === "off") return false;
        const targetHour = NUDGE_HOUR[pref] ?? 9;
        let localHour: number;
        try {
          localHour = Number(
            new Intl.DateTimeFormat("en-GB", {
              hour: "numeric",
              hour12: false,
              timeZone: p?.timezone || "UTC",
            }).format(new Date()),
          );
        } catch {
          localHour = new Date().getUTCHours();
        }
        return localHour === targetHour;
      });
    }

    if (allUserIds.length === 0) {
      return new Response(
        JSON.stringify({ success: true, sent: 0, message: "No users due for a nudge this hour" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Find users who have NOT checked in today
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { data: todayCheckIns } = await supabase
      .from("check_ins")
      .select("user_id")
      .in("user_id", allUserIds)
      .gte("created_at", todayStart.toISOString());

    const checkedInToday = new Set((todayCheckIns || []).map((c: { user_id: string }) => c.user_id));
    const needsReminderUserIds = allUserIds.filter((id: string) => !checkedInToday.has(id));

    if (needsReminderUserIds.length === 0) {
      console.log("All opted-in users have already checked in today.");
      return new Response(
        JSON.stringify({ success: true, sent: 0, message: "All users already checked in today" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Fetch push subscriptions for users who haven't checked in
    const { data: subscriptions } = await supabase
      .from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth")
      .in("user_id", needsReminderUserIds);

    let pushCount = 0;
    let staleCount = 0;

    for (const sub of subscriptions || []) {
      try {
        const result = await sendPushNotification(
          { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
          {
            title: "🌿 Daily Check-In",
            body: "Take a moment to check in with yourself. How are you feeling today?",
            icon: "/favicon.ico",
            tag: "daily-checkin-reminder",
            url: "/check-in",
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

    console.log(`Check-in reminder complete. Pushed: ${pushCount}, Stale removed: ${staleCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        pushed: pushCount,
        staleRemoved: staleCount,
        eligibleUsers: needsReminderUserIds.length,
        alreadyCheckedIn: checkedInToday.size,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Check-in reminder error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
