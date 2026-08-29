// Hourly reminder runner: daily check-in reminder at each person's chosen
// local hour, a weekly progress nudge, and reminders about their active focus.
// Delivery goes through the shared adapter in _shared/push.ts.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import {
  createWebPushSender,
  localHour,
  localWeekday,
  type PushMessage,
  type PushSubscriptionRow,
} from "../_shared/push.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret",
};

const WEEKLY_HOUR_OFFSET = 9; // weekly progress nudge lands Sunday 9am local

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  const authHeader = req.headers.get("Authorization") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const bearer = authHeader.replace(/^Bearer\s+/i, "");
  // Scheduled jobs may carry the legacy service-role JWT rather than the
  // current key value, so accept a token whose role claim is service_role.
  let isServiceJwt = false;
  try {
    const payload = JSON.parse(atob(bearer.split(".")[1] || ""));
    isServiceJwt = payload?.role === "service_role" && payload?.ref === "wkhdtaxhbsfuwvyofesz";
  } catch {
    isServiceJwt = false;
  }
  const isCron = Boolean(cronSecret && provided === cronSecret);
  const isService = Boolean(serviceKey && bearer === serviceKey);
  if (!isCron && !isService && !isServiceJwt) {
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
    const sender = await createWebPushSender();

    const { data: prefs, error: prefsError } = await supabase
      .from("user_preferences")
      .select(
        "user_id, push_enabled, push_reminder_hour, push_daily_reminder, push_weekly_progress, push_goal_reminders",
      )
      .eq("push_enabled", true);
    if (prefsError) throw prefsError;

    const userIds = (prefs || []).map((p: any) => p.user_id);
    if (userIds.length === 0) {
      return new Response(JSON.stringify({ success: true, sent: 0, reason: "nobody opted in" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, timezone, nickname")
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
    for (const pref of prefs || []) {
      const profile: any = profileById.get(pref.user_id);
      const tz = profile?.timezone as string | null;
      const hour = localHour(tz, now);
      const weekday = localWeekday(tz, now);
      const targetHour = Math.min(23, Math.max(0, pref.push_reminder_hour ?? 9));

      const goal: any = goalByUser.get(pref.user_id);
      const daysLeft = goal?.ends_on
        ? Math.ceil(
            (new Date(`${goal.ends_on}T00:00:00Z`).getTime() - now.getTime()) / (24 * 3600 * 1000),
          )
        : null;

      // 1. Focus reminder — only when the focus is finishing.
      if (
        pref.push_goal_reminders &&
        goal &&
        daysLeft !== null &&
        daysLeft <= 0 &&
        hour === targetHour
      ) {
        planned.set(pref.user_id, {
          title: "Your focus is ready to review",
          body: `"${String(goal.statement || "Your focus").slice(0, 80)}" — see what changed.`,
          url: "/focus/goal",
          tag: "focus-review",
        });
        continue;
      }

      // 2. Weekly progress — Sunday morning.
      if (pref.push_weekly_progress && weekday === 0 && hour === WEEKLY_HOUR_OFFSET) {
        const count = weekCounts.get(pref.user_id) || 0;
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
      if (
        pref.push_daily_reminder &&
        hour === targetHour &&
        !checkedInSinceYesterday.has(pref.user_id)
      ) {
        const name = profile?.nickname ? `${profile.nickname}, ` : "";
        planned.set(pref.user_id, {
          title: "Time to check in",
          body: `${name}two minutes to record how today has been.`,
          url: "/check-in",
          tag: "daily-check-in",
        });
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

    console.log(`wellbeing reminders: planned ${planned.size}, sent ${sent}, stale ${stale}`);
    return new Response(
      JSON.stringify({ success: true, planned: planned.size, sent, staleRemoved: stale }),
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
