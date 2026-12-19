// Hands a session's call link to its therapist (host link) or its client
// (guest link). Rooms are created on the video service the first time
// someone joins and kept server-side, so links never sit in a table the app
// can read. With no provider key saved it reports `configured: false` and
// the app keeps its previous behaviour.
import { createClient } from "npm:@supabase/supabase-js@2";
import { verifyJwt } from "../_shared/auth.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";
import { callLinkFor, roomEndsAt } from "../_shared/video-room.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  const { data: { user } } = await verifyJwt(req.headers.get("Authorization"));
  if (!user) return json({ error: "unauthorized" }, 401);

  let sessionId = "";
  let action = "join";
  try {
    const body = await req.json();
    sessionId = String(body?.video_session_id ?? "");
    if (body?.action === "end") action = "end";
  } catch { /* handled below */ }
  if (!UUID.test(sessionId)) return json({ error: "invalid_session" }, 400);

  const rl = await checkRateLimit(`video-room:${user.id}`, 30, 60);
  if (!rl.allowed) return json({ error: "too_many_requests" }, 429);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: session } = await admin.from("therapist_client_video_sessions")
    .select("id, therapist_client_id, scheduled_for, duration_minutes, status")
    .eq("id", sessionId).maybeSingle();
  if (!session) return json({ error: "not_found" }, 404);

  const { data: parties } = await admin.from("therapist_clients")
    .select("therapist_user_id, client_user_id").eq("id", session.therapist_client_id).maybeSingle();
  // Same answer for "no such session" and "not yours", so ids cannot be probed.
  if (!parties || (parties.therapist_user_id !== user.id && parties.client_user_id !== user.id)) {
    return json({ error: "not_found" }, 404);
  }
  if (session.status === "cancelled") return json({ error: "cancelled" }, 409);

  // The therapist ends the session for both people: it is marked finished
  // (both pages close the call when they see that) and the room is closed.
  if (action === "end") {
    if (parties.therapist_user_id !== user.id) return json({ error: "forbidden" }, 403);
    await admin.from("therapist_client_video_sessions").update({ status: "completed" }).eq("id", sessionId);
    const { data: endedRoom } = await admin.from("video_session_rooms")
      .select("meeting_id").eq("video_session_id", sessionId).maybeSingle();
    const key = Deno.env.get("WHEREBY_API_KEY");
    if (endedRoom?.meeting_id && key) {
      const del = await fetch(`https://api.whereby.dev/v1/meetings/${encodeURIComponent(String(endedRoom.meeting_id))}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${key}` },
      }).catch(() => null);
      if (del && !del.ok && del.status !== 404) console.error("video provider refused to close the room", del.status);
    }
    await admin.from("video_session_rooms").delete().eq("video_session_id", sessionId);
    return json({ ended: true });
  }

  if (session.status === "completed") return json({ error: "ended" }, 409);

  const apiKey = Deno.env.get("WHEREBY_API_KEY");
  if (!apiKey) return json({ configured: false });

  const now = new Date();
  let { data: room } = await admin.from("video_session_rooms")
    .select("room_url, host_room_url, ends_at").eq("video_session_id", sessionId).maybeSingle();

  if (!room || new Date(room.ends_at) <= now) {
    const endsAt = roomEndsAt(session.scheduled_for, session.duration_minutes, now);
    const res = await fetch("https://api.whereby.dev/v1/meetings", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        endDate: endsAt.toISOString(),
        isLocked: true,
        roomMode: "normal",
        roomNamePrefix: "theralink",
        roomNamePattern: "uuid",
        fields: ["hostRoomUrl"],
      }),
    });
    if (!res.ok) {
      console.error("video provider refused room creation", res.status);
      return json({ configured: true, error: "provider_unavailable" }, 502);
    }
    const made = await res.json();
    if (!made?.roomUrl || !made?.hostRoomUrl || !made?.meetingId) {
      console.error("video provider returned an incomplete room");
      return json({ configured: true, error: "provider_unavailable" }, 502);
    }
    const row = {
      video_session_id: sessionId,
      provider: "whereby",
      meeting_id: String(made.meetingId),
      room_url: String(made.roomUrl),
      host_room_url: String(made.hostRoomUrl),
      ends_at: endsAt.toISOString(),
    };
    if (room) {
      // Expired room: replace it.
      await admin.from("video_session_rooms").update(row).eq("video_session_id", sessionId);
    } else {
      // If both people join at once, the first saved room wins for both.
      await admin.from("video_session_rooms").upsert(row, { onConflict: "video_session_id", ignoreDuplicates: true });
    }
    const { data: saved } = await admin.from("video_session_rooms")
      .select("room_url, host_room_url, ends_at").eq("video_session_id", sessionId).maybeSingle();
    if (!saved) return json({ configured: true, error: "provider_unavailable" }, 502);
    room = saved;
  }

  const url = callLinkFor(parties, user.id, room);
  if (!url) return json({ error: "not_found" }, 404);
  return json({ configured: true, url });
});
