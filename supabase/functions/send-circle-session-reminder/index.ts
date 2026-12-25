import "../_shared/admin-only-delivery.ts";
// Once a day: tells each member about a circle that meets in the next 24 hours.
// It only writes the in-app notification. send-notification-push and
// send-notification-emails deliver it from there, so nobody hears it twice.
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import { nextCircleStart } from "../_shared/circle-time.ts";
import { isTrustedScheduler } from "../_shared/scheduler.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (!(await isTrustedScheduler(req))) return json({ error: "Forbidden" }, 403);

  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const now = new Date();
    const { data: circles, error } = await supabase
      .from("circles")
      .select("id, title, start_time, day_of_week, timezone")
      .not("day_of_week", "is", null);
    if (error) throw error;

    let reminded = 0;
    for (const circle of circles ?? []) {
      const next = nextCircleStart(circle, now);
      if (!next || next.minutes >= 24 * 60) continue;

      const { data: members, error: membersError } = await supabase
        .from("circle_members")
        .select("id, user_id, last_session_reminder")
        .eq("circle_id", circle.id)
        .eq("status", "active");
      if (membersError) throw membersError;
      const due = (members ?? []).filter(
        (m) => !m.last_session_reminder || now.getTime() - new Date(m.last_session_reminder).getTime() > 20 * 3600_000,
      );
      if (due.length === 0) continue;

      // Settings > Notifications > "Circle Session Reminders". No row means on.
      const { data: prefs, error: prefsError } = await supabase
        .from("user_preferences")
        .select("user_id, email_circle_reminders")
        .in("user_id", due.map((m) => m.user_id));
      if (prefsError) throw prefsError;
      const optedOut = new Set((prefs ?? []).filter((p) => p.email_circle_reminders === false).map((p) => p.user_id));
      const toRemind = due.filter((m) => !optedOut.has(m.user_id));
      if (toRemind.length === 0) continue;

      const zone = circle.timezone?.trim() ? ` (${circle.timezone.trim()} time)` : "";
      const { error: insertError } = await supabase.from("notifications").insert(
        toRemind.map((m) => ({
          user_id: m.user_id,
          kind: "circle_session_reminder",
          title: next.today ? "Circle session today" : "Circle session tomorrow",
          body: `Your circle "${circle.title}" meets ${next.today ? "today" : "tomorrow"} at ${circle.start_time!.slice(0, 5)}${zone}.`,
          route: "/circles",
        })),
      );
      if (insertError) {
        console.error("circle reminder insert failed", insertError.message);
        continue;
      }
      await supabase.from("circle_members")
        .update({ last_session_reminder: now.toISOString() })
        .in("id", toRemind.map((m) => m.id));
      reminded += toRemind.length;
    }
    return json({ reminded });
  } catch (e) {
    console.error("circle session reminder failed", e instanceof Error ? e.message : e);
    return json({ error: "Internal server error" }, 500);
  }
});
