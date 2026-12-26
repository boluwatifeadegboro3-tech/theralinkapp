import "../_shared/admin-only-delivery.ts";
// @ts-nocheck -- runtime-verified; upstream type definitions drift between Deno releases
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { localDateKey } from "../_shared/push.ts";
import { REMINDER_REPEAT_GUARD_MINUTES, reminderIsDue } from "../_shared/reminder-timing.ts";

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

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (!(await isTrustedScheduler(req))) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }


  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Starting daily quote notification job...");

    const now = new Date();
    // Loose DB-side filter (a user whose quote already went out in roughly
    // the last day can't be due again) — the real "is it actually their
    // chosen time, in their own timezone, today" check happens per-user
    // below via reminderIsDue + localDateKey, since this function now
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
      if (!reminderIsDue(candidate.reminder_time, candidate.timezone, now)) return false;
      // The time stays due for a few runs in case one is lost: one a day.
      if (candidate.last_quote_notification) {
        const sentDay = localDateKey(candidate.timezone, new Date(candidate.last_quote_notification));
        if (sentDay === localDateKey(candidate.timezone, now)) return false;
      }
      return true;
    });

    if (due.length === 0) {
      return new Response(
        JSON.stringify({ success: true, sent: 0, skipped: 0, message: "nothing due" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const { data: prefRows } = await supabase
      .from('user_preferences')
      .select('user_id, daily_quote_enabled')
      .in('user_id', due.map((u) => u.id));
    // Opt-in only: someone who never switched this on in Settings gets nothing.
    const optedIn = new Set((prefRows || []).filter((p) => p.daily_quote_enabled === true).map((p) => p.user_id));

    // Also skip anyone whose quote went out but could not be marked as sent.
    const { data: justSent, error: justSentError } = await supabase
      .from('notifications')
      .select('user_id')
      .in('user_id', due.map((u) => u.id))
      .eq('kind', 'daily_quote')
      .gte('created_at', new Date(now.getTime() - REMINDER_REPEAT_GUARD_MINUTES * 60000).toISOString());
    if (justSentError) throw justSentError;
    const alreadySent = new Set((justSent || []).map((r) => r.user_id));

    const users = due.filter((u) => optedIn.has(u.id) && !alreadySent.has(u.id));
    console.log(`Found ${users.length} users due a quote this run (${due.length} in window, ${due.length - users.length} not opted in or already sent)`);

    let sentCount = 0;
    const skippedCount = due.length - users.length;

    for (const user of users) {
      const quote = getQuoteForUser(user.onboarding_goals || []);

      // The push and email sweeps deliver this row, once each, by the person's own switches.
      const { error: notifyError } = await supabase.from('notifications').insert({
        user_id: user.id,
        kind: 'daily_quote',
        title: 'A moment for today',
        body: `"${quote.text}" — ${quote.author}`,
        route: '/dashboard',
      });
      if (notifyError) {
        // Not marked as sent, so the next run inside the window tries again.
        console.error(`daily quote notification insert failed for ${user.id}:`, notifyError);
        continue;
      }

      // Update last_quote_notification
      await supabase
        .from('profiles')
        .update({ last_quote_notification: new Date().toISOString() })
        .eq('id', user.id);

      sentCount++;
    }

    console.log(`Job complete. Sent: ${sentCount}, Skipped: ${skippedCount}`);

    return new Response(
      JSON.stringify({
        success: true,
        sent: sentCount,
        skipped: skippedCount,
        message: `Sent ${sentCount} daily quote notifications`,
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
