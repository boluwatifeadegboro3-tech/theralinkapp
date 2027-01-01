// Edge function: reflect-on-checkin
// Takes the user's just-completed check-in answers and returns a short
// 2-3 sentence Cormorant-style reflection that mirrors what they said.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { buildLanguageInstruction, knownLanguage } from "../_shared/language-names.ts";
import { getAiConsent, consentAllows } from "../_shared/ai-consent.ts";
import { buildTonePrompt } from "../_shared/tone.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Body {
  opening_question?: string;
  opening_answer?: string;
  mood_words?: string[];
  body_zones?: string[];
  one_sentence?: string;
  time_band?: string;
  life_context?: string[];
  language?: string;
}

/** Strips HTML tags and markdown emphasis the model sometimes adds. */
function stripMarkup(input: string): string {
  return input
    .replace(/```[a-zA-Z]*\n?/g, "")
    .replace(/`/g, "")
    .replace(/<\/?[a-zA-Z][^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\*\*|__/g, "")
    .replace(/(^|\s)[*_]([^*_\n]+)[*_](?=\s|$|[.,!?])/g, "$1$2")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

const cap = (s: unknown, n: number) => (typeof s === "string" ? s.slice(0, n) : "");
const capArr = (a: unknown, itemMax: number, listMax: number) =>
  Array.isArray(a) ? a.slice(0, listMax).map((x) => cap(x, itemMax)).filter(Boolean) : [];

function sanitize(body: any): Body {
  return {
    opening_question: cap(body?.opening_question, 300),
    opening_answer: cap(body?.opening_answer, 1000),
    mood_words: capArr(body?.mood_words, 40, 20),
    body_zones: capArr(body?.body_zones, 40, 20),
    one_sentence: cap(body?.one_sentence, 500),
    time_band: cap(body?.time_band, 40),
    life_context: capArr(body?.life_context, 60, 20),
    language: cap(body?.language, 10),
  };
}

// Static fallback reflections, used only when the AI gateway is unavailable
// or errors — translated up front since there's no AI call to carry the
// language instruction in that path.
const FALLBACK_TEXT: Record<string, { heavy: string; lighter: string; anxious: string; default: string }> = {
  en: {
    heavy: "You arrived with weight today. Naming it is already a small act of care. Let this evening be a little softer.",
    lighter: "Something shifted today. that is worth noticing. Try to stay with the lightness for a moment longer.",
    anxious: "The worry is real, and so is the fact that you stopped to look at it. That counts. Slow your next breath.",
    default: "Thank you for showing up to this. Even a small check in counts. Your day has been seen.",
  },
  es: {
    heavy: "Hoy llegaste cargando un peso. Nombrarlo ya es un pequeño acto de cuidado. Que esta noche sea un poco más suave.",
    lighter: "Algo cambió hoy. Vale la pena notarlo. Intenta quedarte con esa ligereza un momento más.",
    anxious: "La preocupación es real, y también lo es el hecho de que te detuviste a mirarla. Eso cuenta. Respira más despacio.",
    default: "Gracias por presentarte hoy. Incluso un pequeño registro cuenta. Tu día ha sido visto.",
  },
  fr: {
    heavy: "Vous êtes arrivé(e) avec un poids aujourd'hui. Le nommer est déjà un petit acte de soin. Que cette soirée soit un peu plus douce.",
    lighter: "Quelque chose a changé aujourd'hui. Cela mérite d'être remarqué. Essayez de rester avec cette légèreté un moment de plus.",
    anxious: "L'inquiétude est réelle, tout comme le fait de vous être arrêté(e) pour la regarder. Cela compte. Ralentissez votre prochaine respiration.",
    default: "Merci d'être venu(e) jusqu'ici. Même un petit point compte. Votre journée a été vue.",
  },
  pt: {
    heavy: "Você chegou hoje carregando um peso. Nomeá-lo já é um pequeno ato de cuidado. Que esta noite seja um pouco mais suave.",
    lighter: "Algo mudou hoje. Isso vale a pena notar. Tente ficar com essa leveza por mais um momento.",
    anxious: "A preocupação é real, assim como o fato de você ter parado para olhar para ela. Isso conta. Desacelere sua próxima respiração.",
    default: "Obrigado por comparecer a isso. Até um pequeno check-in conta. Seu dia foi visto.",
  },
  de: {
    heavy: "Du bist heute mit einer Last angekommen. Sie zu benennen ist bereits ein kleiner Akt der Fürsorge. Lass diesen Abend etwas sanfter sein.",
    lighter: "Heute hat sich etwas verändert. Das ist es wert, bemerkt zu werden. Versuche, noch einen Moment bei dieser Leichtigkeit zu bleiben.",
    anxious: "Die Sorge ist real, und ebenso die Tatsache, dass du innegehalten hast, um sie anzuschauen. Das zählt. Verlangsame deinen nächsten Atemzug.",
    default: "Danke, dass du hier aufgetaucht bist. Selbst ein kleiner Check-in zählt. Dein Tag wurde gesehen.",
  },
  zh: {
    heavy: "今天你带着沉重的心情而来。说出它已经是一种小小的自我关怀。让今晚稍微柔和一些吧。",
    lighter: "今天有些事情发生了变化，这值得被注意到。试着再多停留在这份轻松里一会儿。",
    anxious: "这份担忧是真实的，而你停下来正视它这件事也同样真实，这很重要。放慢你接下来的呼吸。",
    default: "谢谢你今天出现在这里。哪怕是小小的打卡也很重要。你的这一天被看见了。",
  },
  ar: {
    heavy: "لقد وصلت اليوم حاملًا ثقلًا. تسميته هو بالفعل عمل صغير من الرعاية. فلتكن هذه الأمسية أكثر لطفًا قليلًا.",
    lighter: "تغيّر شيء ما اليوم. هذا يستحق الانتباه. حاول أن تبقى مع هذا الشعور بالخفة للحظة أطول.",
    anxious: "القلق حقيقي، وكذلك حقيقة أنك توقفت لتنظر إليه. هذا مهم. أبطئ نفسك التالي.",
    default: "شكرًا لحضورك اليوم. حتى تسجيل بسيط له قيمة. يومك قد رُئي.",
  },
  hi: {
    heavy: "आज आप एक बोझ लेकर आए। उसे नाम देना पहले से ही देखभाल का एक छोटा कार्य है। आज की शाम थोड़ी और नरम होने दें।",
    lighter: "आज कुछ बदला है। यह ध्यान देने लायक है। कोशिश करें कि इस हल्केपन के साथ थोड़ी देर और रहें।",
    anxious: "चिंता असली है, और यह तथ्य भी असली है कि आपने रुककर उसे देखा। यह मायने रखता है। अपनी अगली सांस धीमी करें।",
    default: "यहाँ आने के लिए धन्यवाद। एक छोटा चेक-इन भी मायने रखता है। आपका दिन देखा गया है।",
  },
  ja: {
    heavy: "今日は重さを抱えてやってきましたね。それを言葉にすることは、すでに小さな自分へのケアです。今夜は少し穏やかに過ごせますように。",
    lighter: "今日、何かが変わりました。それは気づく価値があります。もう少しその軽やかさと一緒にいてみてください。",
    anxious: "その不安は本物です。そして、立ち止まってそれを見つめたことも本物です。それには意味があります。次の呼吸をゆっくりと。",
    default: "今日ここに来てくれてありがとう。小さなチェックインでも十分意味があります。あなたの一日は見届けられました。",
  },
  ko: {
    heavy: "오늘 당신은 무거운 마음으로 왔어요. 그것을 이름 붙이는 것 자체가 이미 작은 돌봄의 행동이에요. 오늘 저녁은 조금 더 부드러워지길 바라요.",
    lighter: "오늘 뭔가가 바뀌었어요. 그건 주목할 가치가 있어요. 그 가벼움과 조금 더 함께 머물러 보세요.",
    anxious: "그 걱정은 진짜예요. 그리고 멈춰서 그것을 들여다본 것도 진짜예요. 그건 의미가 있어요. 다음 숨을 천천히 쉬어보세요.",
    default: "오늘 여기 와줘서 고마워요. 작은 체크인도 의미가 있어요. 당신의 하루는 보였어요.",
  },
  tr: {
    heavy: "Bugün bir ağırlıkla geldin. Onu adlandırmak zaten küçük bir öz bakım eylemi. Bu akşam biraz daha yumuşak olsun.",
    lighter: "Bugün bir şey değişti. Bu fark edilmeye değer. Bu hafifliğe biraz daha eşlik etmeye çalış.",
    anxious: "Endişe gerçek, durup ona bakman da öyle. Bu önemli. Bir sonraki nefesini yavaşlat.",
    default: "Bugün burada olduğun için teşekkürler. Küçük bir check-in bile önemli. Günün görüldü.",
  },
  it: {
    heavy: "Oggi sei arrivato/a con un peso. Nominarlo è già un piccolo atto di cura. Che questa sera sia un po' più dolce.",
    lighter: "Oggi qualcosa è cambiato. Vale la pena notarlo. Prova a restare con questa leggerezza ancora un momento.",
    anxious: "La preoccupazione è reale, così come il fatto che ti sei fermato/a a guardarla. Questo conta. Rallenta il tuo prossimo respiro.",
    default: "Grazie per esserti presentato/a. Anche un piccolo check-in conta. La tua giornata è stata vista.",
  },
  nl: {
    heavy: "Je kwam vandaag met iets zwaars aan. Het te benoemen is al een kleine daad van zorg. Laat deze avond een beetje zachter zijn.",
    lighter: "Er is vandaag iets verschoven. Dat is het opmerken waard. Probeer nog even bij die lichtheid te blijven.",
    anxious: "De zorg is echt, en dat je stilstond om ernaar te kijken ook. Dat telt. Vertraag je volgende ademhaling.",
    default: "Bedankt dat je hiervoor kwam. Zelfs een korte check-in telt. Jouw dag is gezien.",
  },
  id: {
    heavy: "Hari ini kamu datang dengan membawa beban. Menyebutkannya saja sudah menjadi tindakan perawatan diri yang kecil. Semoga malam ini terasa sedikit lebih lembut.",
    lighter: "Ada sesuatu yang berubah hari ini. Itu patut diperhatikan. Coba tetap dengan kelegaan itu sedikit lebih lama.",
    anxious: "Kekhawatiran itu nyata, begitu juga fakta bahwa kamu berhenti sejenak untuk melihatnya. Itu berarti. Perlambat napas berikutnya.",
    default: "Terima kasih sudah hadir untuk ini. Bahkan check-in kecil pun berarti. Harimu telah dilihat.",
  },
  vi: {
    heavy: "Hôm nay bạn đến với một gánh nặng. Việc gọi tên nó đã là một hành động tự chăm sóc nhỏ. Hãy để buổi tối này nhẹ nhàng hơn một chút.",
    lighter: "Có điều gì đó đã thay đổi hôm nay. Điều đó đáng được chú ý. Hãy cố gắng ở lại với sự nhẹ nhõm đó thêm một chút nữa.",
    anxious: "Nỗi lo lắng là có thật, và việc bạn dừng lại để nhìn nó cũng vậy. Điều đó có ý nghĩa. Hãy làm chậm hơi thở tiếp theo của bạn.",
    default: "Cảm ơn bạn đã có mặt hôm nay. Ngay cả một lần check-in nhỏ cũng có ý nghĩa. Ngày của bạn đã được nhìn thấy.",
  },
  th: {
    heavy: "วันนี้คุณมาพร้อมกับความหนักอึ้ง การเรียกชื่อมันคือการดูแลตัวเองเล็ก ๆ แล้ว ขอให้ค่ำคืนนี้นุ่มนวลขึ้นอีกนิด",
    lighter: "วันนี้มีบางอย่างเปลี่ยนไป นั่นควรค่าแก่การสังเกต ลองอยู่กับความเบาสบายนี้ต่ออีกสักครู่",
    anxious: "ความกังวลนั้นเป็นเรื่องจริง และการที่คุณหยุดมองมันก็เป็นเรื่องจริงเช่นกัน นั่นมีความหมาย ค่อย ๆ หายใจช้าลง",
    default: "ขอบคุณที่มาปรากฏตัวในวันนี้ แม้แต่การเช็คอินเล็ก ๆ ก็มีความหมาย วันของคุณได้รับการมองเห็นแล้ว",
  },
  pl: {
    heavy: "Dziś przyszedłeś/aś z ciężarem. Nazwanie go to już mały akt troski. Niech ten wieczór będzie odrobinę łagodniejszy.",
    lighter: "Coś się dziś zmieniło. Warto to zauważyć. Spróbuj zostać z tą lekkością jeszcze przez chwilę.",
    anxious: "Zmartwienie jest prawdziwe, podobnie jak fakt, że zatrzymałeś/aś się, by na nie spojrzeć. To się liczy. Zwolnij swój następny oddech.",
    default: "Dziękuję, że tu jesteś. Nawet krótka odprawa się liczy. Twój dzień został zauważony.",
  },
  uk: {
    heavy: "Сьогодні ти прийшов(ла) з тягарем. Назвати його — це вже маленький акт турботи. Нехай цей вечір буде трохи м'якшим.",
    lighter: "Сьогодні щось змінилося. Це варто помітити. Спробуй залишитися з цією легкістю ще трохи.",
    anxious: "Тривога реальна, як і те, що ти зупинився(лася), щоб на неї подивитися. Це важливо. Сповільни свій наступний подих.",
    default: "Дякую, що прийшов(ла) сьогодні. Навіть невеликий чекін має значення. Твій день був поміченим.",
  },
  ru: {
    heavy: "Сегодня ты пришёл(ла) с тяжестью. Назвать её — это уже маленький акт заботы. Пусть этот вечер будет немного мягче.",
    lighter: "Сегодня что-то изменилось. Это стоит заметить. Постарайся остаться с этой лёгкостью ещё немного.",
    anxious: "Тревога реальна, как и то, что ты остановился(лась), чтобы взглянуть на неё. Это важно. Замедли своё следующее дыхание.",
    default: "Спасибо, что пришёл(ла) сегодня. Даже небольшая отметка имеет значение. Твой день был замечен.",
  },
};

function fallback(b: Body): string {
  // Without ready words in their language nothing is shown, rather than English.
  const texts = FALLBACK_TEXT[knownLanguage(b.language) ?? "en"];
  if (!texts) return "";
  const moods = (b.mood_words || []).map((m) => m.toLowerCase());
  if (moods.includes("heavy") || moods.includes("raw")) return texts.heavy;
  if (moods.includes("lighter") || moods.includes("grateful")) return texts.lighter;
  if (moods.includes("anxious") || moods.includes("restless")) return texts.anxious;
  return texts.default;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  let body: Body = {};
  try {
    // Require a verified Supabase JWT — this function calls the paid AI gateway.
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const token = authHeader.slice(7);
    const authClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false } },
    );
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (claimsError || !userId) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Per-user + per-IP rate limits to protect AI credits.
    const ipPrefix = ipPrefixFromRequest(req);
    const rlUser = await checkRateLimit(`reflect-on-checkin:user:${userId}`, 30, 3600);
    const rlIp = await checkRateLimit(`reflect-on-checkin:ip:${ipPrefix}`, 60, 3600);
    if (!rlUser.allowed || !rlIp.allowed) {
      const retryAfter = Math.max(rlUser.retryAfter, rlIp.retryAfter);
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json", "Retry-After": String(retryAfter) },
      });
    }

    const raw = await req.json().catch(() => ({}));
    body = sanitize(raw);
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ reflection: fallback(body) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // authClient above has no RLS-authenticated session (persistSession:
    // false, no forwarded Authorization header), so the consent read needs
    // its own service-role client. Response is always the fixed
    // {reflection} shape with no "declined" marker the caller checks, so a
    // declined consent resolves through the same fallback() used above.
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const consent = await getAiConsent(admin, userId);
    if (!consentAllows(consent, "personalization")) {
      return new Response(JSON.stringify({ reflection: fallback(body) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: toneProfile } = await admin
      .from("profiles")
      .select("tone_preferences, pronouns")
      .eq("id", userId)
      .maybeSingle();
    const tonePrompt = buildTonePrompt(toneProfile);

    const system = `You are Theralink reflecting on what the user just shared in a daily check-in. You SYNTHESISE — you do not echo their words back at them.
RULES (strict):
- 2 to 3 sentences. Never more. Under 60 words total.
- Plain text ONLY. Never output HTML tags (no <i>, <em>, <b>, <p>), markdown, asterisks, underscores or backticks. Styling is handled by the app.
- Quiet, plain, grounded English. No clinical jargon.
- Name the PATTERN: one concrete observation drawn across their mood words, body sensations and one-sentence answer (e.g. "the worry is sitting in your chest, not your thoughts").
- Name the likely DRIVER: what seems to be underneath it, inferred from life context and the one sentence. Stay tentative — "sounds like", "may be". Never assert a diagnosis.
- Say what it MEANS for them right now: one honest, non-clinical line about the shape of today.
- Do NOT repeat their words verbatim. Do NOT list their answers back to them. Do NOT fix, advise, or prescribe.
- Second person. Warm. Never cheerful. Never "I" or "we".
- No questions. No emojis. No bullet points.
Return JSON: { "reflection": "<text>" }${tonePrompt}${buildLanguageInstruction(body.language)}`;

    const userPrompt = `Check-in:
Time of day: ${body.time_band ?? "unknown"}
Life context (anchor): ${(body.life_context || []).join(", ") || "(none)"}
Opening question: ${body.opening_question ?? ""}
Opening answer: ${body.opening_answer ?? ""}
Mood words: ${(body.mood_words || []).join(", ") || "(none)"}
Body zones: ${(body.body_zones || []).join(", ") || "(none)"}
One sentence: ${body.one_sentence ?? ""}

Write the reflection now. JSON only.`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: system },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!resp.ok) {
      console.error("reflect-on-checkin gateway error", resp.status, await resp.text());
      return new Response(JSON.stringify({ reflection: fallback(body) }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const jsonResp = await resp.json();
    const content = jsonResp?.choices?.[0]?.message?.content;
    let parsed: any = null;
    try { parsed = typeof content === "string" ? JSON.parse(content) : content; } catch { /* ignore */ }
    const text = typeof parsed?.reflection === "string" ? stripMarkup(parsed.reflection) : "";
    return new Response(JSON.stringify({ reflection: text || fallback(body) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("reflect-on-checkin error", e);
    return new Response(JSON.stringify({ reflection: fallback(body) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
