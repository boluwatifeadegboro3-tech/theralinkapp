import { voiceInLanguage } from "../_shared/email-reader.ts";
import type { EmailVoice } from "../_shared/email-say.ts";
import "../_shared/admin-only-delivery.ts";
import { isTrustedScheduler } from "../_shared/scheduler.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { localMinuteOfDay, localWeekday, pushToUser } from "../_shared/push.ts";
import { decidePush, pushCategory, pushText } from "../_shared/notification-push-rules.ts";

// Sends each new in-app notification as a Web Push to the devices its
// recipient turned push on for, once. The person's switches decide which
// kinds go (Messages, Client activity / connections, Session requests,
// System updates); safety and payment notices always go. Quiet hours and a
// therapist's availability windows hold the rest until they end, and
// "Pause all notifications" is applied by the delivery guard
// (admin-only-delivery imports quiet-mode). Runs every few minutes.

Deno.serve(async (req) => {
  if (!(await isTrustedScheduler(req))) {
    return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 });
  }
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Alerts held overnight stay unsent, so read past them: otherwise enough
  // people in quiet hours would keep everyone else's alerts from going out.
  const rows: { id: string; user_id: string; kind: string; title: string; body: string; route: string | null; created_at: string }[] = [];
  for (let page = 0, after = ""; page < 5; page++) {
    let query = supabase
      .from("notifications")
      .select("id, user_id, kind, title, body, route, created_at")
      .is("pushed_at", null)
      .order("created_at", { ascending: true })
      .limit(1000);
    if (after) query = query.gt("created_at", after);
    const { data, error } = await query;
    if (error) {
      console.error("query failed", error);
      return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 });
    }
    rows.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
    after = data![data!.length - 1].created_at;
  }

  const mark = (id: string) =>
    supabase.from("notifications").update({ pushed_at: new Date().toISOString() }).eq("id", id);

  // One lookup per person per sweep.
  const people = new Map<string, Promise<{ prefs: any; windows: any; quiet: { from?: string | null; until?: string | null }; timezone: string | null; hasDevice: boolean; voice: EmailVoice }>>();
  const personFor = (userId: string) => {
    if (!people.has(userId)) {
      people.set(userId, (async () => {
        const [{ data: prefs }, { data: prof }, { count }, { data: own }] = await Promise.all([
          supabase.from("notification_preferences")
            .select("push_messages, push_new_connection, push_session_request, push_system_updates")
            .eq("user_id", userId).maybeSingle(),
          supabase.from("profiles").select("therapist_quiet_mode, timezone").eq("id", userId).maybeSingle(),
          supabase.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("user_id", userId),
          supabase.from("user_preferences").select("quiet_from, quiet_until, language").eq("user_id", userId).maybeSingle(),
        ]);
        return {
          prefs,
          windows: (prof as any)?.therapist_quiet_mode?.availability_windows ?? [],
          quiet: { from: (own as any)?.quiet_from, until: (own as any)?.quiet_until },
          timezone: (prof as any)?.timezone ?? null,
          hasDevice: (count ?? 0) > 0,
          voice: voiceInLanguage((own as any)?.language),
        };
      })());
    }
    return people.get(userId)!;
  };

  let sent = 0, skipped = 0, waiting = 0;
  const now = new Date();
  for (const n of rows) {
    try {
      const person = await personFor(n.user_id);
      if (!person.hasDevice) { await mark(n.id); skipped++; continue; }
      const decision = decidePush({
        kind: n.kind,
        ageMs: now.getTime() - new Date(n.created_at).getTime(),
        prefs: person.prefs,
        windows: person.windows,
        quiet: person.quiet,
        weekday: localWeekday(person.timezone, now),
        minuteOfDay: localMinuteOfDay(person.timezone, now),
      });
      if (decision === "wait") { waiting++; continue; }
      if (decision === "skip") { await mark(n.id); skipped++; continue; }
      const route = typeof n.route === "string" && n.route.startsWith("/") ? n.route : "/dashboard";
      const words = pushText(n.kind, n.title, n.body);
      const devices = await pushToUser(supabase, n.user_id, {
        title: person.voice.stored(words.title),
        body: person.voice.stored(words.body),
        url: route,
        tag: `${n.kind}:${route}`, // one notice per conversation or screen, replaced by the newest
        urgent: pushCategory(n.kind) === "safety",
      });
      await mark(n.id);
      if (devices > 0) sent++; else skipped++;
    } catch (err) {
      // Leave it unmarked: the next sweep tries again until it is a day old.
      console.error("push sweep item failed", err);
    }
  }

  return new Response(JSON.stringify({ sent, skipped, waiting }), { headers: { "Content-Type": "application/json" } });
});
