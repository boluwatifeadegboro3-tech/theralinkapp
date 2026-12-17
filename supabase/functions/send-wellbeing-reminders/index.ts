import "../_shared/admin-only-delivery.ts";
// Reminder runner, polled every 5 minutes: daily check-in reminder and
// weekly progress nudge at each person's own chosen local time
// (profiles.reminder_time), plus reminders about their active focus.
// Delivery goes through the shared adapter in _shared/push.ts.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import {
  createWebPushSender,
  inReminderWindow,
  localWeekday,
  type PushMessage,
  type PushSender,
  type PushSubscriptionRow,
} from "../_shared/push.ts";
import { shouldStayQuiet, usualReminderTime } from "../_shared/reminder-timing.ts";

// Push delivery is one of several things this run does (alongside the
// check-in/weekly-progress/milestone *email* paths below, which don't touch
// VAPID at all). A missing or malformed VAPID key must not take those down
// too -- so a failure here falls back to a sender that just skips push
// (never marks a subscription stale) instead of throwing out of the whole
// handler.
async function createPushSenderOrNoop(): Promise<PushSender> {
  try {
    return await createWebPushSender();
  } catch (err) {
    console.error("push sender unavailable, continuing without push delivery:", err);
    return { deliver: () => Promise.resolve({ success: false, stale: false, status: 0 }) };
  }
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
    const sender = await createPushSenderOrNoop();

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
      .or("push_enabled.eq.true,checkin_reminder_enabled.eq.true,email_weekly_summary.eq.true");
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
    const planned = new Map<string, PushMessage>();
    // Users due a daily check-in nudge this run — tracked separately from
    // `planned` so the in-app notification + email (sent regardless of push
    // subscription, same as every other notification) doesn't accidentally
    // widen to the weekly-progress/focus-reminder messages too.
    const dailyReminderUserIds = new Set<string>();
    const weeklyProgressUserIds = new Set<string>();
    // Users who already got a milestone notification in the last 7 days —
    // milestones celebrate crossing a threshold, so one per week at most.
    const { data: recentMilestones } = await supabase
      .from("notifications")
      .select("user_id")
      .in("user_id", userIds)
      .eq("kind", "progress_milestone")
      .gte("created_at", weekAgo);
    const recentlyMilestoned = new Set((recentMilestones || []).map((r: any) => r.user_id));
    const milestoneUserIds = new Set<string>();
    for (const pref of prefs || []) {
      const profile: any = profileById.get(pref.user_id);
      const tz = profile?.timezone as string | null;
      const weekday = localWeekday(tz, now);
      const targetHour = Math.min(23, Math.max(0, pref.push_reminder_hour ?? 9));
      // The one time-of-day preference users can actually see and change
      // (NudgeTimeCard.tsx, profiles.reminder_time) — drives both the daily
      // check-in reminder and the weekly progress nudge below, so "a gentle
      // nudge at a time they choose" applies consistently to both.
      const learnedTime = profile?.reminder_time_chosen ? null : usualReminderTime(checkInTimes.get(pref.user_id) ?? [], tz);
      const dueNow = inReminderWindow(learnedTime ?? profile?.reminder_time, tz, now);

      const goal: any = goalByUser.get(pref.user_id);
      const daysLeft = goal?.ends_on
        ? Math.ceil(
            (new Date(`${goal.ends_on}T00:00:00Z`).getTime() - now.getTime()) / (24 * 3600 * 1000),
          )
        : null;

      // 1. Focus reminder — only when the focus is finishing. Now that this
      // function runs every 5 minutes (not hourly) to support exact-time
      // delivery below, `hour === targetHour` alone would fire 12 times in
      // the matching hour — narrowed to the same 5-minute window check.
      if (
        pref.push_goal_reminders &&
        goal &&
        daysLeft !== null &&
        daysLeft <= 0 &&
        inReminderWindow(`${String(targetHour).padStart(2, "0")}:00`, tz, now)
      ) {
        planned.set(pref.user_id, {
          title: "Your focus is ready to review",
          body: `"${String(goal.statement || "Your focus").slice(0, 80)}" — see what changed.`,
          url: "/focus/goal",
          tag: "focus-review",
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
        weeklyProgressUserIds.add(pref.user_id);
        planned.set(pref.user_id, {
          title: "Your week in review",
          body:
            count > 0
              ? `${count} check-in${count === 1 ? "" : "s"} this week. See what they show.`
              : "A quiet week. Take a look at where things stand.",
          url: "/progress",
          tag: "weekly-progress",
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
        dailyReminderUserIds.add(pref.user_id);
        planned.set(pref.user_id, {
          title: "Time to check in",
          body: `${name}two minutes to record how today has been.`,
          url: "/check-in",
          tag: "daily-check-in",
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
          milestoneUserIds.add(pref.user_id);
          planned.set(pref.user_id, {
            title: "A full week of check-ins",
            body: "Seven days in a row — a real milestone. See how the week looked.",
            url: "/progress",
            tag: "progress-milestone",
          });
        }
      }
    }

    if (planned.size === 0) {
      return new Response(JSON.stringify({ success: true, sent: 0, reason: "nothing due" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("id, user_id, endpoint, p256dh, auth")
      .in("user_id", [...planned.keys()]);

    let sent = 0;
    let stale = 0;
    for (const sub of (subs || []) as PushSubscriptionRow[]) {
      const message = planned.get(sub.user_id);
      if (!message) continue;
      const result = await sender.deliver(sub, message);
      if (result.success) sent++;
      else if (result.stale) {
        await supabase.from("push_subscriptions").delete().eq("id", sub.id);
        stale++;
      } else {
        console.error(`push failed for ${sub.id}: ${result.status}`);
      }
    }

    // The daily check-in nudge also goes through the shared in-app
    // notification table, same as every other notification kind — this is
    // what lets send-notification-emails pick it up and email it to anyone
    // with email_all_notifications on, regardless of whether they have a
    // push subscription (push-only delivery meant email-only users, or
    // anyone without a push sub yet, never got nudged at all).
    if (dailyReminderUserIds.size > 0) {
      const rows = [...dailyReminderUserIds].map((userId) => {
        const message = planned.get(userId)!;
        return {
          user_id: userId,
          kind: "self_reminder",
          title: message.title,
          body: message.body,
          route: message.url,
        };
      });
      const { error: notifyError } = await supabase.from("notifications").insert(rows);
      if (notifyError) console.error("daily reminder notification insert failed:", notifyError);
    }

    // Same reasoning for the weekly progress summary — email_weekly_summary
    // had no mechanism reading it at all before this, so nobody with that
    // toggle on (and push off) ever got the message by any channel.
    if (weeklyProgressUserIds.size > 0) {
      const rows = [...weeklyProgressUserIds].map((userId) => {
        const message = planned.get(userId)!;
        return {
          user_id: userId,
          kind: "weekly_progress_summary",
          title: message.title,
          body: message.body,
          route: message.url,
        };
      });
      const { error: notifyError } = await supabase.from("notifications").insert(rows);
      if (notifyError) console.error("weekly progress notification insert failed:", notifyError);
    }

    // Milestones go through the same in-app + email path.
    if (milestoneUserIds.size > 0) {
      const rows = [...milestoneUserIds].map((userId) => {
        const message = planned.get(userId)!;
        return {
          user_id: userId,
          kind: "progress_milestone",
          title: message.title,
          body: message.body,
          route: message.url,
        };
      });
      const { error: notifyError } = await supabase.from("notifications").insert(rows);
      if (notifyError) console.error("milestone notification insert failed:", notifyError);
    }

    console.log(`wellbeing reminders: planned ${planned.size}, sent ${sent}, stale ${stale}, notified ${dailyReminderUserIds.size + weeklyProgressUserIds.size}`);
    return new Response(
      JSON.stringify({ success: true, planned: planned.size, sent, staleRemoved: stale, notified: dailyReminderUserIds.size + weeklyProgressUserIds.size }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("send-wellbeing-reminders error:", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
