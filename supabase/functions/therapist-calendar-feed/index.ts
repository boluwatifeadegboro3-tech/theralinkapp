// Read-only calendar subscription for a therapist's own sessions.
// Calendar apps cannot sign in, so the secret key in the link is the only
// credential: it maps to exactly one therapist, can be replaced or turned
// off by them, and stops working if therapist access is removed.
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildCalendarFeed, type FeedSession } from "../_shared/calendar-feed.ts";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";

const APP_ORIGIN = "https://theralinkapp.me";
const notFound = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain" } });

Deno.serve(async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

  const token = new URL(req.url).searchParams.get("token") ?? "";
  if (!/^[0-9a-f]{64}$/.test(token)) return notFound();

  const rl = await checkRateLimit(`calendar-feed:${ipPrefixFromRequest(req)}`, 120, 60);
  if (!rl.allowed) return new Response("Too many requests", { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: feed } = await admin.from("therapist_calendar_feeds")
    .select("therapist_user_id").eq("token", token).maybeSingle();
  if (!feed) return notFound();

  const { data: role } = await admin.from("user_roles")
    .select("role").eq("user_id", feed.therapist_user_id).eq("role", "therapist").maybeSingle();
  if (!role) return notFound();

  // A suspended or banned therapist's link stops working until access returns.
  const { data: standing, error: standingError } = await admin.from("profiles")
    .select("is_banned, suspended_until").eq("id", feed.therapist_user_id).maybeSingle();
  if (standingError) return new Response("Temporarily unavailable", { status: 503 });
  if (standing?.is_banned || (standing?.suspended_until && new Date(standing.suspended_until) > new Date())) return notFound();

  const { data: links, error: linkError } = await admin.from("therapist_clients")
    .select("id").eq("therapist_user_id", feed.therapist_user_id)
    // Only current clients: once a connection ends, its appointments leave the feed.
    .eq("status", "active");
  if (linkError) return new Response("Temporarily unavailable", { status: 503 });

  let sessions: FeedSession[] = [];
  const ids = (links ?? []).map((l) => l.id);
  if (ids.length > 0) {
    const from = new Date(Date.now() - 30 * 86_400_000).toISOString();
    const { data, error } = await admin.from("therapist_client_video_sessions")
      .select("id, scheduled_for, duration_minutes, status")
      .in("therapist_client_id", ids)
      .eq("is_demo", false)
      .neq("status", "cancelled")
      .gte("scheduled_for", from)
      .order("scheduled_for", { ascending: true })
      .limit(1000);
    if (error) return new Response("Temporarily unavailable", { status: 503 });
    sessions = (data ?? []) as FeedSession[];
  }

  return new Response(req.method === "HEAD" ? null : buildCalendarFeed(sessions, APP_ORIGIN), {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'inline; filename="theralink-sessions.ics"',
      "Cache-Control": "private, max-age=300",
    },
  });
});
