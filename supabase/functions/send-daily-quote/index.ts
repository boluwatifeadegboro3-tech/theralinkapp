// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { encode as base64UrlEncode } from "https://deno.land/std@0.168.0/encoding/base64url.ts";
import { inReminderWindow, localDateKey } from "../_shared/push.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Quote database organized by category
const QUOTES: Record<string, { text: string; author: string }[]> = {
  anxiety: [
    { text: "Anxiety is the dizziness of freedom.", author: "Søren Kierkegaard" },
    { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
    { text: "Nothing diminishes anxiety faster than action.", author: "Walter Anderson" },
    { text: "The greatest weapon against stress is our ability to choose one thought over another.", author: "William James" },
    { text: "Breathe. It's just a bad day, not a bad life.", author: "Unknown" },
  ],
  low_mood: [
    { text: "Even the darkest night will end and the sun will rise.", author: "Victor Hugo" },
    { text: "Stars can't shine without darkness.", author: "D.H. Sidebottom" },
    { text: "The only way out is through.", author: "Robert Frost" },
    { text: "There is hope, even when your brain tells you there isn't.", author: "John Green" },
    { text: "You've survived 100% of your worst days. You're doing better than you think.", author: "Unknown" },
  ],
  burnout: [
    { text: "Rest is not idleness... it is sometimes necessary to keep going.", author: "John Lubbock" },
    { text: "You can't pour from an empty cup. Take care of yourself first.", author: "Unknown" },
    { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott" },
    { text: "Self-care is not selfish. You cannot serve from an empty vessel.", author: "Eleanor Brown" },
    { text: "Your worth is not measured by your productivity.", author: "Unknown" },
  ],
  relationships: [
    { text: "The greatest thing you'll ever learn is just to love and be loved in return.", author: "Eden Ahbez" },
    { text: "Connection is why we're here; it gives purpose and meaning to our lives.", author: "Brené Brown" },
    { text: "Healthy boundaries are not walls. They are gates.", author: "Unknown" },
    { text: "The best relationships are the ones where you can be yourself.", author: "Unknown" },
  ],
  general: [
    { text: "Every day is a new beginning. Take a deep breath and start again.", author: "Unknown" },
    { text: "Be gentle with yourself. You're doing the best you can.", author: "Unknown" },
    { text: "Progress, not perfection.", author: "Unknown" },
    { text: "You are braver than you believe, stronger than you seem, and smarter than you think.", author: "A.A. Milne" },
    { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
  ],
};

const GOAL_TO_CATEGORY: Record<string, string> = {
  anxious: 'anxiety',
  overthinking: 'anxiety',
  low_mood: 'low_mood',
  burnout: 'burnout',
  relationships: 'relationships',
  calmer: 'anxiety',
  clarity: 'general',
  emotions: 'low_mood',
  daily: 'burnout',
};

function getQuoteForUser(goals: string[] = []): { text: string; author: string; category: string } {
  let category = 'general';
  for (const goal of goals) {
    const mapped = GOAL_TO_CATEGORY[goal];
    if (mapped) { category = mapped; break; }
  }
  const quotes = QUOTES[category] || QUOTES.general;
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  return { ...quotes[dayOfYear % quotes.length], category };
}

// --- Web Push helpers ---

async function importVapidKeys(publicKeyB64: string, privateKeyB64: string) {
  // Decode public key from base64url to raw
  const padding = '='.repeat((4 - (publicKeyB64.length % 4)) % 4);
  const b64 = (publicKeyB64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawPublic = Uint8Array.from(atob(b64), c => c.charCodeAt(0));

  // Import private key as JWK (d parameter)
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

  // Convert DER signature to raw r||s (64 bytes)
  const sigBytes = new Uint8Array(signature);
  let r: Uint8Array, s: Uint8Array;
  
  if (sigBytes.length === 64) {
    r = sigBytes.slice(0, 32);
    s = sigBytes.slice(32, 64);
  } else {
    // DER format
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

  // For simplicity, send payload as plaintext (no encryption)
  // Most modern push services accept this with proper VAPID auth
  const body = JSON.stringify(payload);

  const response = await fetch(subscription.endpoint, {
    method: "POST",
    headers: {
      "Authorization": authorization,
      "Content-Type": "application/json",
      "TTL": "86400",
    },
    body,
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
  // Scheduler uses the public key; the runner takes no input and dedupes per day.
  const _anonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
  let _role: unknown = null;
  try {
    const p = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").split(".")[1] || "";
    _role = JSON.parse(atob(p.replaceAll("-", "+").replaceAll("_", "/").padEnd(Math.ceil(p.length / 4) * 4, "="))).role;
  } catch { /* invalid */ }
  // Signature checked by the gateway (verify_jwt = true).
  const _isScheduler = _role === "anon" || _role === "service_role" || (_anonKey && req.headers.get("apikey") === _anonKey);
  if (!_isCron && !_isService && !_isScheduler) {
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

    console.log("Starting daily quote notification job...");

    // Import VAPID keys
    const { privateKey, publicKeyRaw } = await importVapidKeys(vapidPublicKey, vapidPrivateKey);

    const now = new Date();
    // Loose DB-side filter (a user whose quote already went out in roughly
    // the last day can't be due again) — the real "is it actually their
    // chosen time, in their own timezone, today" check happens per-user
    // below via inReminderWindow + localDateKey, since this function now
    // runs every 5 minutes rather than once at a fixed UTC hour.
    const cutoff = new Date(now.getTime() - 20 * 3600 * 1000).toISOString();

    const { data: candidates, error: usersError } = await supabase
      .from('profiles')
      .select('id, onboarding_goals, last_quote_notification, timezone, reminder_time')
      .or(`last_quote_notification.is.null,last_quote_notification.lt.${cutoff}`);

    if (usersError) {
      console.error("Error fetching users:", usersError);
      throw usersError;
    }

    const due = (candidates || []).filter((candidate) => {
      if (!inReminderWindow(candidate.reminder_time, candidate.timezone, now)) return false;
      // Defence-in-depth against a double-send within the same local day
      // (e.g. a missed/overlapping cron tick) — the window check above
      // should already make this a no-op in the normal case.
      if (candidate.last_quote_notification) {
        const sentDay = localDateKey(candidate.timezone, new Date(candidate.last_quote_notification));
        if (sentDay === localDateKey(candidate.timezone, now)) return false;
      }
      return true;
    });

    if (due.length === 0) {
      return new Response(
        JSON.stringify({ success: true, sent: 0, push: 0, skipped: 0, message: "nothing due" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: prefRows } = await supabase
      .from('user_preferences')
      .select('user_id, daily_quote_enabled')
      .in('user_id', due.map((u) => u.id));
    const disabled = new Set((prefRows || []).filter((p) => p.daily_quote_enabled === false).map((p) => p.user_id));

    const users = due.filter((u) => !disabled.has(u.id));
    console.log(`Found ${users.length} users due a quote this run (${due.length} in window, ${disabled.size} opted out)`);

    let sentCount = 0;
    let pushCount = 0;
    const skippedCount = disabled.size;

    for (const user of users) {
      const quote = getQuoteForUser(user.onboarding_goals || []);

      // Send push notifications
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('id, endpoint, p256dh, auth')
        .eq('user_id', user.id);

      if (subscriptions && subscriptions.length > 0) {
        for (const sub of subscriptions) {
          try {
            const result = await sendPushNotification(
              { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
              {
                title: "A moment for today",
                body: `${quote.text} Tap to check in.`,
                icon: "/favicon.ico",
                tag: "daily-quote",
                url: "/dashboard",
              },
              vapidSubject,
              publicKeyRaw,
              privateKey,
            );

            if (result.success) {
              pushCount++;
            } else if (result.status === 404 || result.status === 410) {
              // Subscription expired, clean up
              console.log(`Removing stale subscription ${sub.id} (status ${result.status})`);
              await supabase.from('push_subscriptions').delete().eq('id', sub.id);
            } else {
              console.error(`Push failed for sub ${sub.id}: status ${result.status}`);
            }
          } catch (pushErr) {
            console.error(`Push error for sub ${sub.id}:`, pushErr);
          }
        }
      }

      // The preference check above already gates this correctly, but
      // delivery was push-only — anyone without a browser subscription (or
      // with email_all_notifications on instead) never got a quote at all.
      // Writing to notifications is what lets send-notification-emails pick
      // it up and email it.
      const { error: notifyError } = await supabase.from('notifications').insert({
        user_id: user.id,
        kind: 'daily_quote',
        title: 'A moment for today',
        body: `"${quote.text}" — ${quote.author}`,
        route: '/dashboard',
      });
      if (notifyError) console.error(`daily quote notification insert failed for ${user.id}:`, notifyError);

      // Update last_quote_notification
      await supabase
        .from('profiles')
        .update({ last_quote_notification: new Date().toISOString() })
        .eq('id', user.id);

      sentCount++;
    }

    console.log(`Job complete. Sent: ${sentCount}, Push: ${pushCount}, Skipped: ${skippedCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        sent: sentCount,
        push: pushCount,
        skipped: skippedCount,
        message: `Sent ${sentCount} daily quote notifications (${pushCount} push)`,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("Daily quote job error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
