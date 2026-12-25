import "../_shared/admin-only-delivery.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createWebPushSender, type PushSender } from '../_shared/push.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Sends through the shared, encrypted Web Push sender (_shared/push.ts).
let sharedPushSender: Promise<PushSender> | null = null;
async function sendWebPush(subscription: { endpoint: string; p256dh: string; auth: string }, payload: string, _vapidKeys?: unknown) {
  sharedPushSender ??= createWebPushSender();
  const sender = await sharedPushSender;
  const p = JSON.parse(payload);
  const result = await sender.deliver({ id: '', user_id: '', ...subscription }, { title: p.title, body: p.body, url: p.url ?? '/circles', tag: 'circle-prestart' });
  return result.stale ? 410 : result.status;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const vapidPublicKey = Deno.env.get('VAPID_PUBLIC_KEY')!;
    const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY')!;
    const vapidSubject = Deno.env.get('VAPID_SUBJECT')!;

    // Find circles whose start_time is 28–32 minutes from now (UTC), on today's day_of_week
    const now = new Date();
    const windowStart = new Date(now.getTime() + 28 * 60 * 1000);
    const windowEnd = new Date(now.getTime() + 32 * 60 * 1000);
    const todayDow = now.getUTCDay(); // 0 = Sunday

    // Format as HH:MM for comparison
    const toTimeStr = (d: Date) =>
      `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;

    const windowStartStr = toTimeStr(windowStart);
    const windowEndStr = toTimeStr(windowEnd);

    const { data: circles, error: circlesError } = await supabase
      .from('circles')
      .select('id, title, start_time, day_of_week')
      .eq('day_of_week', todayDow)
      .gte('start_time', windowStartStr)
      .lte('start_time', windowEndStr);

    if (circlesError) throw circlesError;
    if (!circles || circles.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No circles starting soon' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let totalSent = 0;
    const dedupeWindow = new Date(now.getTime() - 23 * 60 * 60 * 1000).toISOString();

    for (const circle of circles) {
      // Get active members who haven't received a prestart reminder recently
      const { data: members } = await supabase
        .from('circle_members')
        .select('id, user_id, last_prestart_reminder')
        .eq('circle_id', circle.id)
        .in('status', ['active', 'observer'])
        .or(`last_prestart_reminder.is.null,last_prestart_reminder.lt.${dedupeWindow}`);

      if (!members || members.length === 0) continue;

      const userIds = members.map((m: { user_id: string }) => m.user_id);
      const memberIds = members.map((m: { id: string }) => m.id);

      // Get push subscriptions for these users
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('user_id, endpoint, p256dh, auth')
        .in('user_id', userIds);

      if (!subscriptions || subscriptions.length === 0) continue;

      const payload = JSON.stringify({
        title: 'Session Starting Soon',
        body: `Your circle "${circle.title}" begins in 30 minutes.`,
        url: '/circles',
      });

      for (const sub of subscriptions) {
        try {
          await sendWebPush(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            payload,
            { publicKey: vapidPublicKey, privateKey: vapidPrivateKey, subject: vapidSubject }
          );
          totalSent++;
        } catch (e) {
          console.error(`Push failed for user ${sub.user_id}:`, e);
        }
      }

      // Update last_prestart_reminder for these members
      await supabase
        .from('circle_members')
        .update({ last_prestart_reminder: now.toISOString() })
        .in('id', memberIds);
    }

    return new Response(JSON.stringify({ sent: totalSent, circles: circles.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in send-circle-session-prestart:', error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
