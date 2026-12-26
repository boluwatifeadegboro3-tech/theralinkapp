import "../_shared/admin-only-delivery.ts";
// Reminder runner, polled every 5 minutes: daily check-in reminder and
// weekly progress nudge at each person's own chosen local time
// (profiles.reminder_time), plus reminders about their active focus.
// Writes in-app notifications; send-notification-push and
// send-notification-emails deliver them.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { localWeekday } from "../_shared/push.ts";
import { REMINDER_REPEAT_GUARD_MINUTES, reminderIsDue, shouldStayQuiet, usualReminderTime } from "../_shared/reminder-timing.ts";

interface PlannedNotice {
  kind: "focus_review" | "weekly_progress_summary" | "self_reminder" | "progress_milestone";
  title: string;
  body: string;
  route: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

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
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Settings > Notifications has its own "Daily Check-in Reminder" toggle
    // (checkin_reminder_enabled) that is entirely separate from the browser
    // push preferences below — a user can turn it on without ever touching
    // push_enabled. Filtering this query to push_enabled=true only excluded
    // every such user from this function altogether, so their toggle did
    // nothing. The OR here keeps both audiences; push-only gating for the
    // other reminder kinds is still applied per-row further down.
    const { data: prefs, error: prefsError } = await supabase
      .from("user_preferences")
      .select(
        "user_id, push_enabled, push_reminder_hour, push_daily_reminder, push_weekly_progress, push_goal_reminders, checkin_reminder_enabled, email_weekly_summary, email_progress_milestones",
      )
      .or("push_enabled.eq.true,checkin_reminder_enabled.eq.true,email_weekly_summary.eq.true,email_progress_milestones.eq.true");
    if (prefsError) throw prefsError;

    // Check-in reminders are for clients only — therapists never get them.
    const { data: therapistRows } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "therapist")
      .in("user_id", (prefs || []).map((p: any) => p.user_id));
    const therapistIds = new Set((therapistRows || []).map((r: any) => r.user_id));
    const userIds = (prefs || []).map((p: any) => p.user_id);
    if (userIds.length === 0) {
      return new Response(JSON.stringify({ success: true, sent: 0, reason: "nobody opted in" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, timezone, nickname, reminder_time, reminder_time_chosen")
      .in("id", userIds);
    const profileById = new Map((profiles || []).map((p: any) => [p.id, p]));

    const now = new Date();
    const dayAgo = new Date(now.getTime() - 24 * 3600 * 1000).toISOString();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString();

    const { data: recentCheckIns } = await supabase
      .from("check_ins")
      .select("user_id, created_at")
      .in("user_id", userIds)
      .gte("created_at", weekAgo);
    const checkedInSinceYesterday = new Set(
      (recentCheckIns || [])
        .filter((c: any) => c.created_at >= dayAgo)
        .map((c: any) => c.user_id),
    );
    // Three weeks of check-in times (for the usual-time reminder) and the
    // last daily reminder each person got (for going quiet when ignored).
    const threeWeeksAgo = new Date(now.getTime() - 21 * 24 * 3600 * 1000).toISOString();
    const { data: longerCheckIns } = await supabase
      .from("check_ins")
      .select("user_id, created_at")
      .in("user_id", userIds)
      .gte("created_at", threeWeeksAgo)
      .order("created_at", { ascending: false })
      .limit(5000);
    const checkInTimes = new Map<string, string[]>();
    for (const c of longerCheckIns || []) {
      const list = checkInTimes.get(c.user_id) ?? [];
      list.push(c.created_at);
      checkInTimes.set(c.user_id, list);
    }
    const { data: recentReminders } = await supabase
      .from("notifications")
      .select("user_id, created_at")
      .in("user_id", userIds)
      .eq("kind", "self_reminder")
      .gte("created_at", weekAgo)
      .order("created_at", { ascending: false });
    const lastReminderAt = new Map<string, string>();
    for (const r of recentReminders || []) if (!lastReminderAt.has(r.user_id)) lastReminderAt.set(r.user_id, r.created_at);

    // Reminders stay due for a few runs in case one is lost, so whoever got one
    // just now is left out. If this can't be read, nobody is reminded this run.
    const { data: justSent, error: justSentError } = await supabase
      .from("notifications")
      .select("user_id")
      .in("user_id", userIds)
      .in("kind", ["self_reminder", "weekly_progress_summary", "focus_review"])
      .gte("created_at", new Date(now.getTime() - REMINDER_REPEAT_GUARD_MINUTES * 60000).toISOString());
    if (justSentError) throw justSentError;
    const justReminded = new Set((justSent || []).map((r: any) => r.user_id));

    const weekCounts = new Map<string, number>();
    for (const c of recentCheckIns || []) {
      weekCounts.set(c.user_id, (weekCounts.get(c.user_id) || 0) + 1);
    }

    const { data: goals } = await supabase
      .from("wellbeing_goals")
      .select("user_id, statement, ends_on, status")
      .in("user_id", userIds)
      .eq("status", "active");
    const goalByUser = new Map((goals || []).map((g: any) => [g.user_id, g]));

    // Plan one message per person, highest value first.
    const planned = new Map<string, PlannedNotice>();
    // Users who already got a milestone notification in the last 7 days —
    // milestones celebrate crossing a threshold, so one per week at most.
    const { data: recentMilestones } = await supabase
      .from("notifications")
      .select("user_id")
      .in("user_id", userIds)
      .eq("kind", "progress_milestone")
      .gte("created_at", weekAgo);
    const recentlyMilestoned = new Set((recentMilestones || []).map((r: any) => r.user_id));
    // A finished focus is mentioned once a week, not every day until it is reviewed.
    const { data: recentReviews } = await supabase
      .from("notifications")
      .select("user_id")
      .in("user_id", userIds)
      .eq("kind", "focus_review")
      .gte("created_at", weekAgo);
    const recentlyAskedToReview = new Set((recentReviews || []).map((r: any) => r.user_id));
    for (const pref of prefs || []) {
      const profile: any = profileById.get(pref.user_id);
      const tz = profile?.timezone as string | null;
      const weekday = localWeekday(tz, now);
      const targetHour = Math.min(23, Math.max(0, pref.push_reminder_hour ?? 9));
      // The one time-of-day preference users can actually see and change
      // (NotificationChoices.tsx, profiles.reminder_time) — drives both the daily
      // check-in reminder and the weekly progress nudge below, so "a gentle
      // nudge at a time they choose" applies consistently to both.
      const learnedTime = profile?.reminder_time_chosen ? null : usualReminderTime(checkInTimes.get(pref.user_id) ?? [], tz);
      const dueNow = !justReminded.has(pref.user_id) && reminderIsDue(learnedTime ?? profile?.reminder_time, tz, now);

      const goal: any = goalByUser.get(pref.user_id);
      const daysLeft = goal?.ends_on
        ? Math.ceil(
            (new Date(`${goal.ends_on}T00:00:00Z`).getTime() - now.getTime()) / (24 * 3600 * 1000),
          )
        : null;

      // 1. Focus reminder — only when the focus is finishing. Now that this
      // function runs every 5 minutes (not hourly) to support exact-time
      // delivery below, `hour === targetHour` alone would fire 12 times in
      // the matching hour — narrowed to the same time check.
      if (
        pref.push_goal_reminders &&
        goal &&
        !recentlyAskedToReview.has(pref.user_id) &&
        daysLeft !== null &&
        daysLeft <= 0 &&
        !justReminded.has(pref.user_id) &&
        reminderIsDue(`${String(targetHour).padStart(2, "0")}:00`, tz, now)
      ) {
        planned.set(pref.user_id, {
          kind: "focus_review",
          title: "Your focus is ready to review",
          body: `"${String(goal.statement || "Your focus").slice(0, 80)}" — see what changed.`,
          route: "/focus/goal",
        });
        continue;
      }

      // 2. Weekly progress — Sunday morning. push_weekly_progress (the
      // browser-push preferences card) and email_weekly_summary (the actual
      // Settings > Notifications "Weekly Progress Summary" switch) are
      // independent surfaces for the same message, same pattern as the
      // daily reminder above.
      if ((pref.push_weekly_progress || pref.email_weekly_summary) && weekday === 0 && dueNow) {
        const count = weekCounts.get(pref.user_id) || 0;
        planned.set(pref.user_id, {
          kind: "weekly_progress_summary",
          title: "Your week in review",
          body:
            count > 0
              ? `${count} check-in${count === 1 ? "" : "s"} this week. See what they show.`
              : "A quiet week. Take a look at where things stand.",
          route: "/progress",
        });
        continue;
      }

      // 3. Daily check-in reminder — only if they have not checked in.
      // Either toggle is enough to qualify: push_daily_reminder (the
      // browser-push preferences card) and checkin_reminder_enabled (the
      // actual Settings > Notifications "Daily Check-in Reminder" switch)
      // are independent surfaces for the same reminder.
      if (
        (pref.push_daily_reminder || pref.checkin_reminder_enabled) &&
        !therapistIds.has(pref.user_id) &&
        dueNow &&
        !checkedInSinceYesterday.has(pref.user_id) &&
        !shouldStayQuiet(checkInTimes.get(pref.user_id)?.[0] ?? null, lastReminderAt.get(pref.user_id) ?? null, now)
      ) {
        const name = profile?.nickname ? `${profile.nickname}, ` : "";
        planned.set(pref.user_id, {
          kind: "self_reminder",
          title: "Time to check in",
          body: `${name}two minutes to record how today has been.`,
          route: "/check-in",
        });
      }

      // 4. Progress milestone — this is what the Settings > Notifications
      // "Progress Milestones" switch (email_progress_milestones) actually
      // drives. Celebrates a real, data-backed threshold: a full week of
      // daily check-ins. One per week at most, and never invented.
      if (
        pref.email_progress_milestones &&
        (weekCounts.get(pref.user_id) || 0) >= 7 &&
        !recentlyMilestoned.has(pref.user_id)
      ) {
        if (!planned.has(pref.user_id)) {
          planned.set(pref.user_id, {
            kind: "progress_milestone",
            title: "A full week of check-ins",
            body: "Seven days in a row — a real milestone. See how the week looked.",
            route: "/progress",
          });
        }
      }
    }

    if (planned.size === 0) {
      return new Response(JSON.stringify({ success: true, sent: 0, reason: "nothing due" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // One in-app notification each. The push and email sweeps deliver it, so
    // the person's switches and quiet hours apply and nothing arrives twice.
    const rows = [...planned].map(([userId, message]) => ({ user_id: userId, ...message }));
    const { error: notifyError } = await supabase.from("notifications").insert(rows);
    if (notifyError) throw notifyError;

    console.log(`wellbeing reminders: ${rows.length}`);
    return new Response(JSON.stringify({ success: true, notified: rows.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("send-wellbeing-reminders error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
