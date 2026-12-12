// Narrates a Library guide with a natural studio-quality voice.
// Audio is generated once per exact text (sha-256) and cached in the private
// guide-audio bucket; later listeners receive a short-lived signed link.
import { createClient } from "npm:@supabase/supabase-js@2";
import { generateSpeech, GatewayError } from "npm:@lovable.dev/ai-gateway";
import { verifyJwt } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const VOICE = "hpp4J3VqNfWAUOO0d1Us" as const;
const MAX_TEXT = 20000;
const CHUNK = 4000;

function chunks(text: string): string[] {
  const parts: string[] = [];
  let cur = "";
  for (const s of text.split(/(?<=[.!?])\s+/)) {
    if ((cur + " " + s).length > CHUNK && cur) { parts.push(cur.trim()); cur = s; }
    else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: auth } = await verifyJwt(req.headers.get("Authorization"));
    if (!auth.user) return json({ error: "Please sign in to listen." }, 401);

    const body = await req.json().catch(() => null);
    const guideId = typeof body?.guideId === "string" ? body.guideId : "";
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!/^[a-z0-9-]{1,80}$/.test(guideId) || !text || text.length > MAX_TEXT) {
      return json({ error: "Invalid guide." }, 400);
    }

    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    const hash = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
    const path = `${guideId}/${hash}.mp3`;

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const bucket = admin.storage.from("guide-audio");

    const { data: existing } = await bucket.list(guideId, { search: `${hash}.mp3` });
    if (!existing?.some((f) => f.name === `${hash}.mp3`)) {
      const parts = chunks(text);
      const buffers: Uint8Array[] = [];
      for (let i = 0; i < parts.length; i++) {
        const audio = await generateSpeech({
          model: "elevenlabs/eleven_multilingual_v2",
          voice_id: VOICE,
          text: parts[i],
          output_format: "mp3_44100_128",
          previous_text: parts[i - 1]?.slice(-300) ?? null,
          next_text: parts[i + 1]?.slice(0, 300) ?? null,
          voice_settings: { stability: 0.6, similarity_boost: 0.75, style: 0.2, use_speaker_boost: true, speed: 0.95 },
        });
        buffers.push(new Uint8Array(await (await audio.blob()).arrayBuffer()));
      }
      const blob = new Blob(buffers, { type: "audio/mpeg" });
      const { error: upErr } = await bucket.upload(path, blob, { contentType: "audio/mpeg", upsert: true });
      if (upErr) throw upErr;
    }

    const { data: signed, error: signErr } = await bucket.createSignedUrl(path, 60 * 60 * 6);
    if (signErr || !signed) throw signErr ?? new Error("sign failed");
    return json({ url: signed.signedUrl });
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("guide-narration gateway error", e.code, e.httpStatus);
      // The voice service being out of balance or busy is an expected state,
      // not an app failure: answer normally with no audio so every listener
      // quietly falls back to the device voice instead of raising an error.
      const reason = e.httpStatus === 402 ? "balance" : e.httpStatus === 429 ? "busy" : "unavailable";
      return json({ url: null, unavailable: reason });
    }
    console.error("guide-narration failed", e instanceof Error ? e.message : String(e));
    return json({ error: "The narrator voice isn't available right now." }, 500);
  }
});
