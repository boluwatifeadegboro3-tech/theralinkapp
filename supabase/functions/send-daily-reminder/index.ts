import "../_shared/admin-only-delivery.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const UNSUBSCRIBE_SECRET = Deno.env.get("UNSUBSCRIBE_HMAC_SECRET")!;

function isAuthorizedCron(req: Request): boolean {
  const cronSecret = Deno.env.get("CRON_SECRET");
  const provided = req.headers.get("x-cron-secret");
  const authHeader = req.headers.get("Authorization") || "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (cronSecret && provided === cronSecret) return true;
  if (serviceKey && authHeader === `Bearer ${serviceKey}`) return true;
  return false;
}

async function generateUnsubscribeToken(userId: string): Promise<string> {
  const timestamp = Date.now().toString();
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(UNSUBSCRIBE_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${userId}|${timestamp}`));
  const hmacHex = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return btoa(`${userId}|${timestamp}|${hmacHex}`);
}

// 14 distinct daily reminders. rotated by day-of-year so content varies every day
const DAILY_VARIANTS: Array<{
  subject: (name: string) => string;
  eyebrow: string;
  heading: (name: string) => string;
  body: string;
  highlight: { title: string; lines: string[] };
  cta: string;
  closing: string;
}> = [
  {
    subject: (n) => `${n}, a small moment for you today 🌿`,
    eyebrow: "TODAY'S INVITATION",
    heading: (n) => `Hey ${n}, how are you really doing?`,
    body: "Not the polite version. The honest one. Take 60 seconds to check in with yourself. no one's watching, no judgement.",
    highlight: { title: "A 60-second check-in", lines: ["🌡️ Log your mood", "💭 Notice what you're feeling", "🌱 See your week unfold"] },
    cta: "Check in now",
    closing: "Small moments compound. You've got this.",
  },
  {
    subject: (n) => `${n}, your mind deserves a pause 💜`,
    eyebrow: "REMINDER",
    heading: (n) => `${n}, when did you last breathe. really breathe?`,
    body: "Between meetings, messages and to-dos, your nervous system rarely gets a break. Two minutes of grounding can shift your whole day.",
    highlight: { title: "Quick reset tools", lines: ["🌬️ Box breathing (2 min)", "🧊 5-4-3-2-1 grounding", "🚶 Sensory walk"] },
    cta: "Try a tool",
    closing: "Calm is a skill. Practice it gently.",
  },
  {
    subject: () => `Tiny progress is still progress 🌱`,
    eyebrow: "TODAY",
    heading: (n) => `Hi ${n}. one small step today?`,
    body: "Healing isn't linear and it isn't loud. Often it looks like a single check-in, a moment of honesty, or asking for help.",
    highlight: { title: "What feels doable today?", lines: ["✍️ Write one sentence in your journal", "📚 Read one lesson", "💬 Talk to Thera AI for 5 minutes"] },
    cta: "Open Theralink",
    closing: "Whatever you choose is enough.",
  },
  {
    subject: (n) => `${n}, what's on your mind? 💭`,
    eyebrow: "JOURNAL PROMPT",
    heading: () => `Sometimes writing it down is the first step to letting it go.`,
    body: "Your thoughts deserve a place to land. Even three lines can clear the static and help you see what's really going on.",
    highlight: { title: "Today's prompt", lines: ['"What\'s taking up the most space in my head right now?"', '"What would I say to a friend feeling this way?"', '"What do I actually need today?"'] },
    cta: "Open journal",
    closing: "There's no wrong way to journal. Just start.",
  },
  {
    subject: () => `A gentle nudge from Theralink 🌿`,
    eyebrow: "THIS WEEK",
    heading: (n) => `${n}, your patterns are showing you something.`,
    body: "Look back at your last few check-ins. Notice anything? Sometimes the data we collect about ourselves is the kindest mirror we have.",
    highlight: { title: "Explore your trends", lines: ["📊 Mood patterns over time", "🔍 What's helping, what's not", "🎯 One focus for this week"] },
    cta: "View your progress",
    closing: "You're learning yourself. That matters.",
  },
  {
    subject: (n) => `${n}, you're allowed to rest 🛌`,
    eyebrow: "PERMISSION SLIP",
    heading: () => `Rest isn't a reward you earn. it's a need you meet.`,
    body: "If today is heavy, you don't have to push through. Lower the bar. Do the minimum. Survival is enough.",
    highlight: { title: "Low-energy options", lines: ["🌙 Body scan (3 min)", "🎧 Calming audio", "❤️ Self-compassion practice"] },
    cta: "Find something gentle",
    closing: "Be soft with yourself today.",
  },
  {
    subject: () => `Your weekly wellness moment 🌸`,
    eyebrow: "REFLECTION",
    heading: (n) => `${n}, what went well this week?`,
    body: "Our brains are wired to notice what's wrong. Spend a minute on what went right. even something small. It rewires the lens.",
    highlight: { title: "Three good things", lines: ["✨ One small win", "🤝 One kind moment", "🌟 One thing you're proud of"] },
    cta: "Capture them now",
    closing: "Joy is allowed, even on hard days.",
  },
  {
    subject: (n) => `Hey ${n}. let's talk about it 💬`,
    eyebrow: "THERA AI",
    heading: () => `Some thoughts are too tangled to face alone.`,
    body: "Thera is here whenever you need to think out loud. No appointments, no waiting, no judgement. just a quiet place to process.",
    highlight: { title: "What you can talk through", lines: ["💭 A spiral you can't shake", "🧩 A decision you're stuck on", "💔 Something that hurt today"] },
    cta: "Open Thera chat",
    closing: "You don't have to carry it by yourself.",
  },
  {
    subject: () => `One question for today 🌿`,
    eyebrow: "DAILY QUESTION",
    heading: (n) => `${n}, what does your body need right now?`,
    body: "Water? Stillness? Movement? Food? Connection? Your body is always sending signals. Today, listen to one of them.",
    highlight: { title: "Tiny acts of care", lines: ["🥤 Drink a full glass of water", "🚶 Step outside for 5 minutes", "📵 Put your phone in another room"] },
    cta: "Log a check-in",
    closing: "Tending to your body tends to your mind.",
  },
  {
    subject: (n) => `${n}, a kind reminder 💜`,
    eyebrow: "TRUTH",
    heading: () => `You're doing better than you think.`,
    body: "If you're reading this, you're still showing up. for your wellbeing, for the version of you that's growing. That counts.",
    highlight: { title: "Notice the evidence", lines: ["🪴 You opened this email", "🌱 You're thinking about your wellbeing", "💪 You're trying"] },
    cta: "See how far you've come",
    closing: "Progress is quieter than we expect.",
  },
  {
    subject: () => `Tools for today's hard moment 🌬️`,
    eyebrow: "WHEN IT'S HARD",
    heading: (n) => `${n}, here's what helps when everything feels too much.`,
    body: "You don't need to feel okay to take one tiny action. Pick one. The rest can wait.",
    highlight: { title: "Crisis-aware tools", lines: ["🆘 'I'm spiraling' button", "🧊 Cold water on wrists", "📞 Reach out to someone safe"] },
    cta: "Find a tool now",
    closing: "This wave will pass. You will get through it.",
  },
  {
    subject: (n) => `${n}, your future self says thanks 🌟`,
    eyebrow: "LONG VIEW",
    heading: () => `Every check-in builds a clearer picture.`,
    body: "Each tiny note, mood log, and reflection becomes data your future self (and your therapist) can use. Today's small act is tomorrow's insight.",
    highlight: { title: "Build your archive", lines: ["📖 One journal entry", "📊 Today's mood", "🎯 One thing you're working on"] },
    cta: "Add to your story",
    closing: "Future you is grateful.",
  },
  {
    subject: () => `Connection matters 🤝`,
    eyebrow: "TOGETHER",
    heading: (n) => `${n}, who's in your corner today?`,
    body: "We heal in connection. If you're feeling alone, even reaching out to one person. or one moderator-led circle. can shift everything.",
    highlight: { title: "Find your people", lines: ["👥 Join a peer circle", "🧑‍⚕️ Browse therapists", "💬 Message someone you trust"] },
    cta: "Explore community",
    closing: "You are not as alone as you feel.",
  },
  {
    subject: (n) => `Welcome back, ${n} 🌿`,
    eyebrow: "TODAY",
    heading: () => `One mindful minute can change your day.`,
    body: "You don't need an hour. You don't need a perfect routine. One minute of intentional attention is enough to shift the whole rhythm.",
    highlight: { title: "Try this now", lines: ["🌬️ One slow exhale", "👀 Notice three things in the room", "💗 Place a hand on your chest"] },
    cta: "Start a 1-min practice",
    closing: "Begin where you are. That's always enough.",
  },
];

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

function buildEmailHtml(opts: {
  name: string;
  variant: typeof DAILY_VARIANTS[number];
  unsubscribeUrl: string;
}): string {
  const { name, variant, unsubscribeUrl } = opts;
  const safeName = escapeHtml(name);
  const heading = escapeHtml(variant.heading(safeName));
  const lines = variant.highlight.lines.map(
    (l) => `<tr><td style="padding-bottom:8px;"><p style="margin:0;font-size:14px;color:#4a4a6a;line-height:1.6;">${l}</p></td></tr>`,
  ).join("");

  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background-color:#f4f0f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;padding:40px 20px;"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
  <tr><td align="center" style="padding-bottom:24px;">
    <img src="https://theralinkapp.lovable.app/theralink-logo-plain.png" alt="Theralink" style="height:56px;width:auto;display:block;" />
  </td></tr>
  <tr><td style="background-color:#ffffff;border-radius:16px;padding:40px 36px;box-shadow:0 2px 12px rgba(124,92,191,0.08);">
    <p style="margin:0 0 12px;font-size:12px;font-weight:700;color:#7c5cbf;text-transform:uppercase;letter-spacing:1px;">${variant.eyebrow}</p>
    <h1 style="margin:0 0 20px;font-size:22px;font-weight:700;color:#1a1a2e;line-height:1.3;">${heading}</h1>
    <p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:#4a4a6a;">${variant.body}</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f0f9;border-radius:12px;padding:20px;margin-bottom:28px;">
      <tr><td style="padding-bottom:12px;"><p style="margin:0;font-size:13px;font-weight:600;color:#7c5cbf;text-transform:uppercase;letter-spacing:0.5px;">${variant.highlight.title}</p></td></tr>
      ${lines}
    </table>
    <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding-bottom:24px;">
      <p style="margin:0 0 16px;font-size:14px;color:#4a4a6a;">Your Today's Focus steps are ready. One small step is enough.</p>
      <a href="https://theralinkapp.me/dashboard#todays-focus" style="display:inline-block;background-color:#7c5cbf;color:#ffffff;padding:14px 36px;border-radius:12px;text-decoration:none;font-weight:600;font-size:15px;">Open today's focus →</a>
    </td></tr></table>
    <p style="margin:0;font-size:14px;line-height:1.7;color:#888;text-align:center;">${variant.closing} 🌿</p>
  </td></tr>
  <tr><td style="padding-top:24px;"><p style="margin:0;font-size:12px;color:#aaa;text-align:center;line-height:1.6;">
    You're receiving this daily reminder as a Theralink member.<br/>
    <a href="${unsubscribeUrl}" style="color:#aaa;text-decoration:underline;">Unsubscribe from reminder emails</a>
  </p></td></tr>
</table></td></tr></table></body></html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  if (!isAuthorizedCron(req)) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) throw new Error("RESEND_API_KEY is not configured");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Pick today's variant by day-of-year so it changes every single day
    const now = new Date();
    const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
    const variant = DAILY_VARIANTS[dayOfYear % DAILY_VARIANTS.length];
    const today = now.toISOString().split("T")[0];

    console.log(`Daily reminder. variant index ${dayOfYear % DAILY_VARIANTS.length}, eyebrow="${variant.eyebrow}"`);

    // Get IDs of users who are clients only (have 'user' role, NOT therapist/admin/moderator)
    const { data: clientRoles, error: rolesError } = await supabase
      .from("user_roles")
      .select("user_id")
      .eq("role", "user");
    if (rolesError) throw rolesError;

    const { data: nonClientRoles } = await supabase
      .from("user_roles")
      .select("user_id")
      .in("role", ["therapist", "admin", "moderator"]);

    const excludeIds = new Set((nonClientRoles || []).map((r: { user_id: string }) => r.user_id));
    const clientIds = Array.from(
      new Set((clientRoles || []).map((r: { user_id: string }) => r.user_id).filter((id: string) => !excludeIds.has(id))),
    );

    if (clientIds.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: "No client users found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch eligible client profiles (not unsubscribed, not already sent today)
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("id, email, nickname, last_reengagement_email, reengagement_email_unsubscribed")
      .in("id", clientIds)
      .eq("reengagement_email_unsubscribed", false)
      .limit(500);
    if (profilesError) throw profilesError;

    // Only people who turned on check-in reminders (off by default).
    const { data: optedIn } = await supabase
      .from("user_preferences")
      .select("user_id")
      .in("user_id", clientIds)
      .eq("checkin_reminder_enabled", true);
    const optedInIds = new Set((optedIn || []).map((r: { user_id: string }) => r.user_id));

    const recipients = (profiles || []).filter((p: { id: string; last_reengagement_email: string | null }) => {
      if (!optedInIds.has(p.id)) return false;
      if (!p.last_reengagement_email) return true;
      return p.last_reengagement_email.split("T")[0] < today;
    });

    let sent = 0;
    let failed = 0;

    for (const user of recipients) {
      const name = user.nickname || "there";
      const unsubToken = await generateUnsubscribeToken(user.id);
      const unsubscribeUrl = `https://theralinkapp.lovable.app/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
      const html = buildEmailHtml({ name, variant, unsubscribeUrl });

      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendApiKey}` },
          body: JSON.stringify({
            from: "Theralink <info@theralinkapp.me>",
            to: [user.email],
            subject: variant.subject(name),
            html,
          }),
        });
        if (!res.ok) {
          failed++;
          console.error(`Resend failed for user ${user.id}: status ${res.status}`);
          continue;
        }
        sent++;
        await supabase.from("profiles").update({ last_reengagement_email: now.toISOString() }).eq("id", user.id);
      } catch (err) {
        failed++;
        console.error(`Error sending to user ${user.id}:`, (err as Error)?.message);
      }
    }

    console.log(`Daily reminder complete. Sent: ${sent}, failed: ${failed}, total clients eligible: ${recipients.length}`);
    return new Response(
      JSON.stringify({ sent, failed, eligible: recipients.length, variantIndex: dayOfYear % DAILY_VARIANTS.length }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    console.error("send-daily-reminder error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
