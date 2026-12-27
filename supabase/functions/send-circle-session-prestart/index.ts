import { voiceInLanguage } from '../_shared/email-reader.ts';
import "../_shared/admin-only-delivery.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { createWebPushSender, type PushSender } from '../_shared/push.ts';
import { isTrustedScheduler } from '../_shared/scheduler.ts';
import { nextCircleStart } from '../_shared/circle-time.ts';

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

  // Only our own scheduler or server may run this.
  if (!(await isTrustedScheduler(req))) {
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

    const now = new Date();
    const { data: allCircles, error: circlesError } = await supabase
      .from('circles')
      .select('id, title, start_time, day_of_week, timezone')
      .not('day_of_week', 'is', null);

    if (circlesError) throw circlesError;
    // About half an hour away, on each circle's own clock.
    const circles = (allCircles ?? []).filter((c) => {
      const next = nextCircleStart(c, now);
      return next !== null && next.minutes >= 28 && next.minutes <= 32;
    });
    if (circles.length === 0) {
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

      const memberIds = members.map((m: { id: string }) => m.id);

      // The same Settings switch as the reminder on the day. No row means on.
      const { data: prefs, error: prefsError } = await supabase
        .from('user_preferences')
        .select('user_id, email_circle_reminders, language')
        .in('user_id', members.map((m: { user_id: string }) => m.user_id));
      if (prefsError) throw prefsError;
      const optedOut = new Set((prefs ?? []).filter((p) => p.email_circle_reminders === false).map((p) => p.user_id));
      const userIds = members.map((m: { user_id: string }) => m.user_id).filter((id: string) => !optedOut.has(id));
      if (userIds.length === 0) continue;

      // Get push subscriptions for these users
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('user_id, endpoint, p256dh, auth')
        .in('user_id', userIds);

      if (!subscriptions || subscriptions.length === 0) continue;

      const languageOf = new Map((prefs ?? []).map((p) => [p.user_id, p.language]));
      const payloadFor = (userId: string) => {
        const { say } = voiceInLanguage(languageOf.get(userId));
        return JSON.stringify({
          title: say('Your circle starts soon'),
          body: say('Your circle "{{circle}}" begins in 30 minutes.', { circle: circle.title }),
          url: '/circles',
        });
      };

      for (const sub of subscriptions) {
        try {
          await sendWebPush(
            { endpoint: sub.endpoint, p256dh: sub.p256dh, auth: sub.auth },
            payloadFor(sub.user_id),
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
