// overwhelm-next-step
// Takes the short list of what a user is carrying right now and returns the
// ONE thing to start with plus ONE small next step. The point is to remove
// decisions from an already overwhelmed person, so the model never asks a
// question back. Deterministic fallback so it always resolves.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { verifyJwt } from "../_shared/auth.ts";
import { buildLanguageInstruction, knownLanguage } from "../_shared/language-names.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { checkRateLimit } from "../_shared/rate-limit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Someone overwhelmed is deliberately waiting on this. Same budget as the
// sibling personalize-checkin-next-steps function — if the AI gateway
// stalls, the deterministic fallback below is already the better UX than
// an indefinite spinner.
const WATCHDOG_MS = 9000;

// Static fallback plan, used only when the AI gateway is unavailable or
// errors — translated up front since there's no AI call to carry the
// language instruction in that path.
const FALLBACK_TEXT: Record<string, { stepWithPick: (pick: string) => string; stepDefault: string; why: string }> = {
  en: {
    stepWithPick: (pick) => `Spend five minutes on the very first part of "${pick}" — nothing more.`,
    stepDefault: "Take five slow breaths, then do the smallest useful thing in front of you.",
    why: "Starting small is enough. The rest can wait.",
  },
  es: {
    stepWithPick: (pick) => `Dedica cinco minutos a la primera parte de "${pick}" — nada más.`,
    stepDefault: "Respira lento cinco veces y luego haz lo más pequeño y útil que tengas delante.",
    why: "Empezar pequeño es suficiente. El resto puede esperar.",
  },
  fr: {
    stepWithPick: (pick) => `Consacrez cinq minutes à la toute première partie de « ${pick} » — rien de plus.`,
    stepDefault: "Prenez cinq respirations lentes, puis faites la plus petite chose utile devant vous.",
    why: "Commencer petit suffit. Le reste peut attendre.",
  },
  pt: {
    stepWithPick: (pick) => `Dedique cinco minutos à primeira parte de "${pick}" — nada mais.`,
    stepDefault: "Respire devagar cinco vezes e depois faça a menor coisa útil à sua frente.",
    why: "Começar pequeno já é suficiente. O resto pode esperar.",
  },
  de: {
    stepWithPick: (pick) => `Widme fünf Minuten dem allerersten Teil von „${pick}“ — nicht mehr.`,
    stepDefault: "Atme fünfmal langsam, und tu dann die kleinste nützliche Sache vor dir.",
    why: "Klein anzufangen reicht. Der Rest kann warten.",
  },
  zh: {
    stepWithPick: (pick) => `花五分钟处理"${pick}"最开始的一小部分——仅此而已。`,
    stepDefault: "慢慢深呼吸五次，然后做眼前最简单、最有用的一件事。",
    why: "从小事做起就够了，其余的可以等等。",
  },
  ar: {
    stepWithPick: (pick) => `اقضِ خمس دقائق على الجزء الأول فقط من "${pick}" — لا شيء أكثر.`,
    stepDefault: "خذ خمسة أنفاس بطيئة، ثم افعل أصغر شيء مفيد أمامك.",
    why: "البدء بشيء صغير يكفي. الباقي يمكن أن ينتظر.",
  },
  hi: {
    stepWithPick: (pick) => `"${pick}" के सबसे पहले हिस्से पर पाँच मिनट बिताएं — बस इतना ही।`,
    stepDefault: "पाँच धीमी साँसें लें, फिर अपने सामने जो सबसे छोटा उपयोगी काम है वह करें।",
    why: "छोटे से शुरू करना ही काफी है। बाकी इंतज़ार कर सकता है।",
  },
  ja: {
    stepWithPick: (pick) => `「${pick}」の最初の部分だけに5分間取り組んでください — それだけで十分です。`,
    stepDefault: "ゆっくり5回呼吸をしてから、目の前にある一番小さくて役立つことをしてください。",
    why: "小さく始めるだけで十分です。残りは後回しで構いません。",
  },
  ko: {
    stepWithPick: (pick) => `"${pick}"의 가장 첫 부분에만 5분을 써보세요 — 그것으로 충분해요.`,
    stepDefault: "천천히 다섯 번 숨을 쉬고, 눈앞에 있는 가장 작고 유용한 일을 하세요.",
    why: "작게 시작하는 것으로 충분해요. 나머지는 기다려도 괜찮아요.",
  },
  tr: {
    stepWithPick: (pick) => `"${pick}"in yalnızca en baştaki kısmına beş dakika ayır — başka bir şey yok.`,
    stepDefault: "Beş kez yavaşça nefes al, sonra önündeki en küçük faydalı şeyi yap.",
    why: "Küçük başlamak yeterli. Gerisi bekleyebilir.",
  },
  it: {
    stepWithPick: (pick) => `Dedica cinque minuti solo alla primissima parte di "${pick}" — nient'altro.`,
    stepDefault: "Fai cinque respiri lenti, poi fai la cosa più piccola e utile che hai davanti.",
    why: "Iniziare in piccolo è sufficiente. Il resto può aspettare.",
  },
  nl: {
    stepWithPick: (pick) => `Besteed vijf minuten aan alleen het allereerste stukje van "${pick}" — niets meer.`,
    stepDefault: "Adem vijf keer langzaam, en doe dan het kleinste nuttige ding dat vóór je ligt.",
    why: "Klein beginnen is genoeg. De rest kan wachten.",
  },
  id: {
    stepWithPick: (pick) => `Luangkan lima menit untuk bagian paling awal dari "${pick}" — tidak lebih.`,
    stepDefault: "Tarik napas perlahan lima kali, lalu lakukan hal berguna terkecil yang ada di depanmu.",
    why: "Memulai dari yang kecil sudah cukup. Sisanya bisa menunggu.",
  },
  vi: {
    stepWithPick: (pick) => `Hãy dành năm phút cho phần đầu tiên của "${pick}" — không gì khác.`,
    stepDefault: "Hít thở chậm năm lần, sau đó làm việc nhỏ hữu ích nhất ngay trước mắt bạn.",
    why: "Bắt đầu từ điều nhỏ là đủ. Phần còn lại có thể chờ.",
  },
  th: {
    stepWithPick: (pick) => `ใช้เวลาห้านาทีกับส่วนแรกสุดของ "${pick}" เท่านั้น — ไม่ต้องทำอย่างอื่น`,
    stepDefault: "หายใจช้า ๆ ห้าครั้ง แล้วทำสิ่งที่เล็กที่สุดและมีประโยชน์ที่อยู่ตรงหน้าคุณ",
    why: "แค่เริ่มจากสิ่งเล็ก ๆ ก็เพียงพอแล้ว ที่เหลือรอได้",
  },
  pl: {
    stepWithPick: (pick) => `Poświęć pięć minut tylko na sam początek „${pick}” — nic więcej.`,
    stepDefault: "Weź pięć powolnych oddechów, a potem zrób najmniejszą przydatną rzecz, którą masz przed sobą.",
    why: "Zaczynanie od małych rzeczy wystarczy. Reszta może poczekać.",
  },
  uk: {
    stepWithPick: (pick) => `Приділи п'ять хвилин лише найпершій частині «${pick}» — більше нічого.`,
    stepDefault: "Зроби п'ять повільних вдихів, а потім найменшу корисну справу перед собою.",
    why: "Почати з малого — достатньо. Решта може почекати.",
  },
  ru: {
    stepWithPick: (pick) => `Удели пять минут только самой первой части «${pick}» — больше ничего.`,
    stepDefault: "Сделай пять медленных вдохов, а затем самое маленькое полезное дело перед тобой.",
    why: "Начать с малого — достаточно. Остальное может подождать.",
  },
};

function fallback(items: string[], language?: string): { pick?: string; step?: string; why?: string } {
  // Without ready words in their language the app shows its own, already translated.
  const texts = FALLBACK_TEXT[knownLanguage(language) ?? "en"];
  if (!texts) return {};
  const pick = items[0] ?? "";
  return {
    pick,
    step: pick ? texts.stepWithPick(pick.slice(0, 80)) : texts.stepDefault,
    why: texts.why,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  let language: string | undefined;
  try {
    const { data: authData } = await verifyJwt(req.headers.get("Authorization"));
    if (!authData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rl = await checkRateLimit(`overwhelm-next-step:user:${authData.user.id}`, 30, 60);
    if (!rl.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(rl.retryAfter) },
      });
    }

    const body = await req.json().catch(() => ({}));
    language = typeof body?.language === "string" ? body.language : undefined;
    const rawItems = Array.isArray(body?.items) ? body.items : [];
    const items = rawItems
      .filter((i: unknown) => typeof i === "string")
      .map((i: string) => i.trim().slice(0, 200))
      .filter(Boolean)
      .slice(0, 10);

    if (items.length === 0) {
      return new Response(JSON.stringify(fallback([], language)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) {
      return new Response(JSON.stringify(fallback(items, language)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // This function's response shape is always {pick, step, why} - the
    // caller doesn't check a "declined"/"source" marker like other AI
    // endpoints do - so a declined consent must resolve through the same
    // deterministic fallback() used for "no key", not requireAiConsent()'s
    // differently-shaped response.
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const consent = await getAiConsent(admin, authData.user.id);
    if (!consentAllows(consent, "personalization")) {
      return new Response(JSON.stringify(fallback(items, language)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const controller = new AbortController();
    const watchdog = setTimeout(() => controller.abort(), WATCHDOG_MS);
    let res: Response;
    try {
      res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        signal: controller.signal,
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content:
                "You help someone who feels overwhelmed. You DECIDE for them. Choose the single item that most deserves attention first and give one concrete step that takes under ten minutes. Warm, plain language, no questions, no lists, no emoji. Return JSON only: {\"pick\":string,\"step\":string,\"why\":string}. 'why' is one short reassuring sentence." +
                buildLanguageInstruction(language),
            },
            { role: "user", content: `Carrying right now:\n- ${items.join("\n- ")}` },
          ],
          response_format: { type: "json_object" },
        }),
      });
    } catch (e) {
      console.warn("overwhelm-next-step watchdog/error", e);
      return new Response(JSON.stringify(fallback(items, language)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } finally {
      clearTimeout(watchdog);
    }

    if (!res.ok) {
      return new Response(JSON.stringify(fallback(items, language)), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    let parsed: any = null;
    try {
      parsed = JSON.parse(data?.choices?.[0]?.message?.content ?? "null");
    } catch {
      parsed = null;
    }

    const out =
      parsed && typeof parsed.step === "string" && parsed.step.trim()
        ? {
            pick: String(parsed.pick ?? items[0]).slice(0, 200),
            step: String(parsed.step).slice(0, 300),
            why: String(parsed.why ?? fallback(items, language).why ?? "").slice(0, 200),
          }
        : fallback(items, language);

    return new Response(JSON.stringify(out), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("overwhelm-next-step error", err);
    return new Response(JSON.stringify(fallback([], language)), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
