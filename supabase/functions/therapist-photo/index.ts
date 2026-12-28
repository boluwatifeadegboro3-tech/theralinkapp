// Gives the person holding a live invitation link a short-lived link to the
// inviting therapist's photo. Therapist photos are private, and someone
// opening an invitation has no account yet, so the invitation link itself is
// what proves they were invited. Only a photo link is ever returned.
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const BUCKET = "therapist-public-photos";
const LINK_SECONDS = 3600;
const Body = z.object({ token: z.string().min(8).max(200) });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  let raw: unknown = null;
  try { raw = await req.json(); } catch { /* handled below */ }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return json({ error: "invalid_request", fields: parsed.error.flatten().fieldErrors }, 400);
  const { token } = parsed.data;

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const now = new Date().toISOString();

  let therapistId: string | null = null;
  const { data: invitation } = await admin
    .from("client_invitations")
    .select("therapist_user_id")
    .eq("token", token).eq("status", "pending").gt("expires_at", now)
    .maybeSingle();
  therapistId = invitation?.therapist_user_id ?? null;
  if (!therapistId) {
    const { data: code } = await admin
      .from("therapist_invite_tokens")
      .select("therapist_user_id")
      .eq("token", token).is("used_by", null).gt("expires_at", now)
      .maybeSingle();
    therapistId = code?.therapist_user_id ?? null;
  }
  if (!therapistId) return json({ url: null });

  const { data: profile } = await admin
    .from("profiles")
    .select("public_photo_url, therapist_avatar_url")
    .eq("id", therapistId)
    .maybeSingle();
  const stored = profile?.public_photo_url || profile?.therapist_avatar_url || "";
  const at = stored.indexOf(`/${BUCKET}/`);
  if (at < 0) return json({ url: null });
  let path = stored.slice(at + BUCKET.length + 2).split(/[?#]/)[0];
  try { path = decodeURIComponent(path); } catch { /* keep as stored */ }
  // Only ever the inviting therapist's own folder.
  if (!path.startsWith(`${therapistId}/`)) return json({ url: null });

  const { data: signed, error } = await admin.storage.from(BUCKET).createSignedUrl(path, LINK_SECONDS);
  return json({ url: error ? null : signed?.signedUrl ?? null });
});
