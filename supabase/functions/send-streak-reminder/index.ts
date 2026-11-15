import "../_shared/admin-only-delivery.ts";
// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { encode as base64UrlEncode } from "https://deno.land/std@0.168.0/encoding/base64url.ts";
import { isAllowedPushEndpoint } from "../_shared/push.ts";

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

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { privateKey, publicKeyRaw } = await importVapidKeys(vapidPublicKey, vapidPrivateKey);

    console.log("Starting streak reminder check...");

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Find users who checked in yesterday but NOT today
    // First get all users who checked in yesterday
    const { data: yesterdayCheckins, error: checkinsError } = await supabase
      .from('check_ins')
      .select('user_id')
      .gte('created_at', `${yesterdayStr}T00:00:00Z`)
      .lt('created_at', `${todayStr}T00:00:00Z`);

    if (checkinsError) throw checkinsError;

    const yesterdayUserIds = [...new Set((yesterdayCheckins || []).map(c => c.user_id))];
    
    if (yesterdayUserIds.length === 0) {
      console.log("No users checked in yesterday");
      return new Response(
        JSON.stringify({ success: true, reminded: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Filter out users who already checked in today
    const { data: todayCheckins } = await supabase
      .from('check_ins')
      .select('user_id')
      .gte('created_at', `${todayStr}T00:00:00Z`)
      .in('user_id', yesterdayUserIds);

    const todayUserIds = new Set((todayCheckins || []).map(c => c.user_id));
    const atRiskUsers = yesterdayUserIds.filter(id => !todayUserIds.has(id));

    if (atRiskUsers.length === 0) {
      console.log("All yesterday's users already checked in today");
      return new Response(
        JSON.stringify({ success: true, reminded: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Filter out users already reminded today
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, last_streak_reminder')
      .in('id', atRiskUsers);

    const eligibleUsers = (profiles || []).filter(p => {
      if (!p.last_streak_reminder) return true;
      return p.last_streak_reminder.split('T')[0] !== todayStr;
    }).map(p => p.id);

    if (eligibleUsers.length === 0) {
      console.log("All at-risk users already reminded today");
      return new Response(
        JSON.stringify({ success: true, reminded: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Calculate streak for each eligible user (count consecutive days before yesterday)
    const usersToRemind: { userId: string; streak: number }[] = [];

    // Get check-ins for the last 30 days for ALL eligible users in a single
    // batched query, then group in memory — avoids one round-trip per user.
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: recentCheckinsAll } = await supabase
      .from('check_ins')
      .select('user_id, created_at')
      .in('user_id', eligibleUsers)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: false });

    const checkinDaysByUser = new Map<string, Set<string>>();
    for (const c of recentCheckinsAll || []) {
      const day = c.created_at.split('T')[0];
      let days = checkinDaysByUser.get(c.user_id);
      if (!days) {
        days = new Set<string>();
        checkinDaysByUser.set(c.user_id, days);
      }
      days.add(day);
    }

    for (const userId of eligibleUsers) {
      const checkinDays = checkinDaysByUser.get(userId);
      if (!checkinDays || checkinDays.size === 0) continue;

      // Count consecutive days ending yesterday
      let streak = 0;
      const checkDate = new Date(yesterday);
      while (checkinDays.has(checkDate.toISOString().split('T')[0])) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }

      // Only remind if streak is 3+ days
      if (streak >= 3) {
        usersToRemind.push({ userId, streak });
      }
    }

    console.log(`${usersToRemind.length} users with streaks at risk`);

    let pushCount = 0;
    let staleCount = 0;

    if (usersToRemind.length > 0) {
      const userIds = usersToRemind.map(u => u.userId);
      const streakMap = new Map(usersToRemind.map(u => [u.userId, u.streak]));

      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('id, user_id, endpoint, p256dh, auth')
        .in('user_id', userIds);

      for (const sub of subscriptions || []) {
        const streak = streakMap.get(sub.user_id) || 0;
        try {
          const result = await sendPushNotification(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            {
              title: "🔥 Streak at Risk!",
              body: `Don't lose your ${streak}-day streak! Check in before midnight.`,
              icon: "/favicon.ico",
              tag: "streak-reminder",
              url: "/checkin",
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

      // Update last_streak_reminder
      await supabase
        .from('profiles')
        .update({ last_streak_reminder: new Date().toISOString() })
        .in('id', userIds);
    }

    console.log(`Streak reminder complete. Reminded: ${usersToRemind.length}, Push: ${pushCount}, Stale: ${staleCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        usersAtRisk: usersToRemind.length,
        pushSent: pushCount,
        staleRemoved: staleCount,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in streak reminder:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
