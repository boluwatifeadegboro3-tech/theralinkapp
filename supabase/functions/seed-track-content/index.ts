import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
const TOKEN = "5397f1f5e9eb862bce79e551c211e84e57d70298ca2cd93c";
Deno.serve(async (req) => {
  if (req.headers.get("x-seed-token") !== TOKEN) return new Response("no", { status: 401 });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const r = await req.json();
  const { data: mods } = await db.from("modules").select("id,content_text").eq("track_id", r.track_id);
  for (const m of mods ?? []) {
    try { const c = JSON.parse(m.content_text); c.references = r.references;
      await db.from("modules").update({ content_text: JSON.stringify(c) }).eq("id", m.id); } catch {}
  }
  let i = r.start;
  for (const nm of r.modules) {
    i++;
    const content = { format: "lessons", lessons: nm.lessons.map((l: any, k: number) => ({ number: k + 1, ...l })), references: r.references };
    const { error } = await db.from("modules").insert({ track_id: r.track_id, title: nm.title, content_text: JSON.stringify(content),
      order_index: i, status: "published", minimum_viable_action: nm.minimum_viable_action, low_energy_option: nm.low_energy_option,
      time_anchor: ["morning","midday","evening","anytime"].includes(nm.time_anchor) ? nm.time_anchor : "anytime" });
    if (error) return new Response(error.message, { status: 500 });
  }
  return new Response("ok");
});
