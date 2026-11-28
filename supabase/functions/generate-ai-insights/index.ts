import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAiConsent } from "../_shared/ai-consent.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkRateLimit, ipPrefixFromRequest } from "../_shared/rate-limit.ts";
import { buildLanguageInstruction } from "../_shared/language-names.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CheckIn {
  id: string;
  // Nullable -- a shared/own Moment reflection (check_ins.entry_type ===
  // 'moment') routinely has no mood or stress recorded, unlike an ordinary
  // check-in.
  mood_int: number | null;
  stress_int: number | null;
  created_at: string;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
}

interface InsightData {
  title: string;
  description: string;
  actionUrl?: string;
  actionLabel?: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  icon?: string;
}

interface GeneratedInsight {
  insight_type: 'prediction' | 'intervention' | 'cohort' | 'warning' | 'celebration';
  insight_data: InsightData;
  confidence: number;
  expires_at: string;
}

interface FallbackTexts {
  dayNames: string[];
  actionLabels: { checkInNow: string; talkItThrough: string; browseSkills: string; checkIn: string };
  buildPicture: { title: string; description: string };
  moodDipped: { title: string; description: string };
  streak: (n: number) => { title: string; description: string };
  worstDay: (day: string) => { title: string; description: string };
  keepBuilding: { title: string; description: string };
}

const FALLBACK_TEXT: Record<string, FallbackTexts> = {
  en: {
    dayNames: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    actionLabels: { checkInNow: "Check In Now", talkItThrough: "Talk It Through", browseSkills: "Browse Skills", checkIn: "Check In" },
    buildPicture: {
      title: "Build your wellness picture",
      description: "Check in a few more times this week to unlock personalized insights about your patterns.",
    },
    moodDipped: {
      title: "Your mood has dipped recently",
      description: "It's okay to have tough days. Consider reaching out or trying a calming exercise.",
    },
    streak: (n) => ({
      title: `${n}-day check-in streak!`,
      description: "Amazing consistency! Regular reflection is a powerful habit for wellbeing.",
    }),
    worstDay: (day) => ({
      title: `${day}s can be challenging`,
      description: `Your mood tends to dip on ${day}s. Plan some self-care for that day.`,
    }),
    keepBuilding: {
      title: "Keep building awareness",
      description: "You're making progress. Continue checking in to deepen your self-understanding.",
    },
  },
  es: {
    dayNames: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
    actionLabels: { checkInNow: "Registrarme ahora", talkItThrough: "Hablarlo", browseSkills: "Explorar habilidades", checkIn: "Registrarme" },
    buildPicture: {
      title: "Construye tu panorama de bienestar",
      description: "Haz check-in unas veces más esta semana para desbloquear información personalizada sobre tus patrones.",
    },
    moodDipped: {
      title: "Tu ánimo ha bajado últimamente",
      description: "Está bien tener días difíciles. Considera buscar apoyo o probar un ejercicio de calma.",
    },
    streak: (n) => ({
      title: `¡${n} días seguidos de check-in!`,
      description: "¡Una constancia increíble! Reflexionar con regularidad es un hábito poderoso para tu bienestar.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} suele ser más difícil`,
      description: `Tu ánimo tiende a bajar cada ${day}. Cuida de ti ese día.`,
    }),
    keepBuilding: {
      title: "Sigue construyendo conciencia",
      description: "Estás progresando. Sigue haciendo check-in para profundizar tu autoconocimiento.",
    },
  },
  fr: {
    dayNames: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
    actionLabels: { checkInNow: "Faire le point maintenant", talkItThrough: "En parler", browseSkills: "Explorer les compétences", checkIn: "Faire le point" },
    buildPicture: {
      title: "Construis ta vision du bien-être",
      description: "Fais quelques check-ins de plus cette semaine pour débloquer des informations personnalisées sur tes habitudes.",
    },
    moodDipped: {
      title: "Ton moral a baissé récemment",
      description: "C'est normal d'avoir des jours difficiles. Pense à en parler ou à essayer un exercice apaisant.",
    },
    streak: (n) => ({
      title: `${n} jours de check-in d'affilée !`,
      description: "Belle régularité ! Réfléchir régulièrement est une habitude puissante pour le bien-être.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} est souvent plus difficile`,
      description: `Ton moral a tendance à baisser chaque ${day}. Prévois un peu de douceur ce jour-là.`,
    }),
    keepBuilding: {
      title: "Continue à développer ta conscience de toi",
      description: "Tu progresses. Continue les check-ins pour approfondir ta connaissance de toi-même.",
    },
  },
  pt: {
    dayNames: ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"],
    actionLabels: { checkInNow: "Fazer check-in agora", talkItThrough: "Conversar sobre isso", browseSkills: "Explorar habilidades", checkIn: "Fazer check-in" },
    buildPicture: {
      title: "Construa seu panorama de bem-estar",
      description: "Faça check-in mais algumas vezes esta semana para desbloquear insights personalizados sobre seus padrões.",
    },
    moodDipped: {
      title: "Seu humor caiu recentemente",
      description: "Tudo bem ter dias difíceis. Considere buscar apoio ou tentar um exercício calmante.",
    },
    streak: (n) => ({
      title: `${n} dias seguidos de check-in!`,
      description: "Consistência incrível! Refletir com regularidade é um hábito poderoso para o bem-estar.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} costuma ser mais difícil`,
      description: `Seu humor tende a cair a cada ${day}. Reserve um cuidado especial nesse dia.`,
    }),
    keepBuilding: {
      title: "Continue construindo autoconsciência",
      description: "Você está progredindo. Continue fazendo check-in para aprofundar seu autoconhecimento.",
    },
  },
  de: {
    dayNames: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
    actionLabels: { checkInNow: "Jetzt einchecken", talkItThrough: "Darüber sprechen", browseSkills: "Fähigkeiten entdecken", checkIn: "Einchecken" },
    buildPicture: {
      title: "Baue dir ein Bild deines Wohlbefindens auf",
      description: "Mach diese Woche noch ein paar Check-ins, um personalisierte Einblicke in deine Muster freizuschalten.",
    },
    moodDipped: {
      title: "Deine Stimmung hat sich zuletzt verschlechtert",
      description: "Es ist okay, schwierige Tage zu haben. Sprich mit jemandem oder probier eine beruhigende Übung.",
    },
    streak: (n) => ({
      title: `${n} Tage in Folge eingecheckt!`,
      description: "Beeindruckende Beständigkeit! Regelmäßiges Reflektieren ist eine starke Gewohnheit fürs Wohlbefinden.",
    }),
    worstDay: (day) => ({
      title: `${day} ist oft schwerer`,
      description: `Deine Stimmung sinkt oft an jedem ${day}. Plane für diesen Tag etwas Selbstfürsorge.`,
    }),
    keepBuilding: {
      title: "Baue dein Bewusstsein weiter aus",
      description: "Du machst Fortschritte. Mach weiter Check-ins, um dich selbst besser zu verstehen.",
    },
  },
  zh: {
    dayNames: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    actionLabels: { checkInNow: "立即打卡", talkItThrough: "聊一聊", browseSkills: "浏览技巧库", checkIn: "打卡" },
    buildPicture: {
      title: "描绘你的健康状态",
      description: "本周再多打几次卡，解锁关于你的模式的个性化洞察。",
    },
    moodDipped: {
      title: "你最近的情绪有所下滑",
      description: "有低落的日子也没关系。可以尝试寻求支持，或做一个平静练习。",
    },
    streak: (n) => ({
      title: `连续打卡 ${n} 天！`,
      description: "坚持得真棒！定期反思是有益身心的强大习惯。",
    }),
    worstDay: (day) => ({
      title: `${day}往往更艰难`,
      description: `你的情绪常在${day}下滑，那天多留一点时间照顾自己。`,
    }),
    keepBuilding: {
      title: "继续培养自我觉察",
      description: "你正在进步。继续打卡，加深对自己的了解。",
    },
  },
  ar: {
    dayNames: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    actionLabels: { checkInNow: "سجّل الآن", talkItThrough: "تحدث عن الأمر", browseSkills: "تصفح المهارات", checkIn: "تسجيل" },
    buildPicture: {
      title: "ابنِ صورة عافيتك",
      description: "سجّل حالتك بضع مرات أخرى هذا الأسبوع لفتح رؤى مخصصة حول أنماطك.",
    },
    moodDipped: {
      title: "تراجع مزاجك مؤخرًا",
      description: "لا بأس أن تمر بأيام صعبة. فكّر في التواصل مع أحد أو تجربة تمرين للتهدئة.",
    },
    streak: (n) => ({
      title: `سلسلة تسجيل ${n} أيام متتالية!`,
      description: "انتظام رائع! التأمل المنتظم عادة قوية لصحتك النفسية.",
    }),
    worstDay: (day) => ({
      title: `غالبًا ما يكون ${day} أصعب`,
      description: `يميل مزاجك للانخفاض في كل ${day}. خصص بعض الوقت للاعتناء بنفسك في ذلك اليوم.`,
    }),
    keepBuilding: {
      title: "واصل بناء وعيك بنفسك",
      description: "أنت تحرز تقدمًا. واصل تسجيل حالتك لتعميق فهمك لنفسك.",
    },
  },
  hi: {
    dayNames: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
    actionLabels: { checkInNow: "अभी चेक-इन करें", talkItThrough: "बात करें", browseSkills: "स्किल्स देखें", checkIn: "चेक-इन करें" },
    buildPicture: {
      title: "अपनी सेहत की तस्वीर बनाएं",
      description: "इस हफ्ते कुछ और बार चेक-इन करें ताकि आपके पैटर्न के बारे में व्यक्तिगत जानकारियां खुल सकें।",
    },
    moodDipped: {
      title: "आपका मूड हाल ही में गिरा है",
      description: "मुश्किल दिन आना ठीक है। किसी से बात करने या शांत करने वाला अभ्यास आज़माने पर विचार करें।",
    },
    streak: (n) => ({
      title: `${n} दिनों की लगातार चेक-इन स्ट्रीक!`,
      description: "शानदार निरंतरता! नियमित रूप से सोचना सेहत के लिए एक शक्तिशाली आदत है।",
    }),
    worstDay: (day) => ({
      title: `${day} अक्सर कठिन होता है`,
      description: `आपका मूड अक्सर हर ${day} को गिर जाता है। उस दिन थोड़ा खुद का ध्यान रखें।`,
    }),
    keepBuilding: {
      title: "आत्म-जागरूकता बढ़ाते रहें",
      description: "आप आगे बढ़ रहे हैं। खुद को बेहतर समझने के लिए चेक-इन करना जारी रखें।",
    },
  },
  ja: {
    dayNames: ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"],
    actionLabels: { checkInNow: "今すぐチェックイン", talkItThrough: "話してみる", browseSkills: "スキルを見る", checkIn: "チェックイン" },
    buildPicture: {
      title: "あなたの心の健康の全体像を描こう",
      description: "今週あと数回チェックインすると、あなたのパターンに関する個別のインサイトが表示されます。",
    },
    moodDipped: {
      title: "最近、気分が落ち込んでいます",
      description: "つらい日があっても大丈夫です。誰かに相談したり、落ち着くためのエクササイズを試してみましょう。",
    },
    streak: (n) => ({
      title: `${n}日連続チェックイン達成！`,
      description: "素晴らしい継続力です！定期的な振り返りは心の健康にとって強力な習慣です。",
    }),
    worstDay: (day) => ({
      title: `${day}は特に大変になりがち`,
      description: `${day}になると気分が落ち込みやすいようです。その日は少し自分を労ってあげましょう。`,
    }),
    keepBuilding: {
      title: "自己理解を深め続けよう",
      description: "着実に前進しています。チェックインを続けて、自分自身への理解を深めましょう。",
    },
  },
  ko: {
    dayNames: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"],
    actionLabels: { checkInNow: "지금 체크인", talkItThrough: "이야기하기", browseSkills: "스킬 둘러보기", checkIn: "체크인" },
    buildPicture: {
      title: "당신의 웰빙 그림을 만들어보세요",
      description: "이번 주에 몇 번 더 체크인하면 당신의 패턴에 대한 맞춤 인사이트가 열려요.",
    },
    moodDipped: {
      title: "최근 기분이 가라앉았어요",
      description: "힘든 날이 있는 건 괜찮아요. 누군가에게 이야기하거나 진정 운동을 해보는 것도 좋아요.",
    },
    streak: (n) => ({
      title: `${n}일 연속 체크인!`,
      description: "정말 꾸준하시네요! 규칙적인 성찰은 웰빙을 위한 강력한 습관이에요.",
    }),
    worstDay: (day) => ({
      title: `${day}은 유독 힘들 수 있어요`,
      description: `${day}마다 기분이 가라앉는 경향이 있어요. 그날은 자신을 위한 시간을 가져보세요.`,
    }),
    keepBuilding: {
      title: "자기 인식을 계속 키워가요",
      description: "잘 나아가고 있어요. 체크인을 계속하며 자신을 더 깊이 이해해보세요.",
    },
  },
  tr: {
    dayNames: ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"],
    actionLabels: { checkInNow: "Şimdi check-in yap", talkItThrough: "Konuş", browseSkills: "Becerilere göz at", checkIn: "Check-in yap" },
    buildPicture: {
      title: "İyilik halinin tablosunu oluştur",
      description: "Bu hafta birkaç kez daha check-in yap, kalıplarınla ilgili kişisel içgörülerin kilidini aç.",
    },
    moodDipped: {
      title: "Son zamanlarda ruh halin düştü",
      description: "Zor günler yaşamak normal. Birine ulaşmayı veya sakinleştirici bir egzersiz denemeyi düşünebilirsin.",
    },
    streak: (n) => ({
      title: `${n} gün üst üste check-in!`,
      description: "Harika bir süreklilik! Düzenli olarak durup düşünmek, iyi oluş için güçlü bir alışkanlıktır.",
    }),
    worstDay: (day) => ({
      title: `${day} genellikle daha zor geçiyor`,
      description: `Ruh halin her ${day} düşme eğiliminde. O gün için biraz kendine zaman ayır.`,
    }),
    keepBuilding: {
      title: "Kendini tanımaya devam et",
      description: "İlerliyorsun. Kendini daha derinden anlamak için check-in yapmaya devam et.",
    },
  },
  it: {
    dayNames: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"],
    actionLabels: { checkInNow: "Fai check-in ora", talkItThrough: "Parlane", browseSkills: "Esplora le abilità", checkIn: "Fai check-in" },
    buildPicture: {
      title: "Costruisci il tuo quadro di benessere",
      description: "Fai check-in ancora qualche volta questa settimana per sbloccare approfondimenti personalizzati sui tuoi schemi.",
    },
    moodDipped: {
      title: "Il tuo umore è calato di recente",
      description: "Va bene avere giornate difficili. Valuta di parlarne con qualcuno o provare un esercizio di rilassamento.",
    },
    streak: (n) => ({
      title: `${n} giorni consecutivi di check-in!`,
      description: "Costanza fantastica! Riflettere regolarmente è un'abitudine potente per il benessere.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} tende a essere più difficile`,
      description: `Il tuo umore tende a calare ogni ${day}. Dedica un po' di cura a te stesso quel giorno.`,
    }),
    keepBuilding: {
      title: "Continua a costruire consapevolezza",
      description: "Stai facendo progressi. Continua a fare check-in per approfondire la conoscenza di te stesso.",
    },
  },
  nl: {
    dayNames: ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"],
    actionLabels: { checkInNow: "Nu inchecken", talkItThrough: "Erover praten", browseSkills: "Vaardigheden bekijken", checkIn: "Inchecken" },
    buildPicture: {
      title: "Bouw je welzijnsbeeld op",
      description: "Check deze week nog een paar keer in om gepersonaliseerde inzichten in je patronen te ontgrendelen.",
    },
    moodDipped: {
      title: "Je stemming is de laatste tijd gezakt",
      description: "Het is oké om moeilijke dagen te hebben. Overweeg om iemand te spreken of een kalmerende oefening te proberen.",
    },
    streak: (n) => ({
      title: `${n} dagen op rij ingecheckt!`,
      description: "Wat een geweldige consistentie! Regelmatig reflecteren is een krachtige gewoonte voor je welzijn.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} is vaak lastiger`,
      description: `Je stemming zakt vaak op elke ${day}. Plan die dag wat extra zelfzorg.`,
    }),
    keepBuilding: {
      title: "Blijf je zelfbewustzijn opbouwen",
      description: "Je boekt vooruitgang. Blijf inchecken om jezelf beter te leren kennen.",
    },
  },
  id: {
    dayNames: ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"],
    actionLabels: { checkInNow: "Check-in sekarang", talkItThrough: "Bicarakan", browseSkills: "Jelajahi keterampilan", checkIn: "Check-in" },
    buildPicture: {
      title: "Bangun gambaran kesejahteraanmu",
      description: "Check-in beberapa kali lagi minggu ini untuk membuka wawasan personal tentang polamu.",
    },
    moodDipped: {
      title: "Suasana hatimu menurun akhir-akhir ini",
      description: "Tidak apa-apa punya hari yang berat. Pertimbangkan untuk bercerita atau mencoba latihan menenangkan diri.",
    },
    streak: (n) => ({
      title: `Check-in ${n} hari berturut-turut!`,
      description: "Konsistensi yang luar biasa! Refleksi rutin adalah kebiasaan yang kuat untuk kesejahteraan.",
    }),
    worstDay: (day) => ({
      title: `${day} sering terasa lebih berat`,
      description: `Suasana hatimu cenderung menurun setiap ${day}. Luangkan waktu untuk merawat dirimu di hari itu.`,
    }),
    keepBuilding: {
      title: "Teruslah membangun kesadaran diri",
      description: "Kamu sedang berkembang. Teruslah check-in untuk memperdalam pemahaman tentang dirimu.",
    },
  },
  vi: {
    dayNames: ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"],
    actionLabels: { checkInNow: "Check-in ngay", talkItThrough: "Trò chuyện về điều này", browseSkills: "Khám phá kỹ năng", checkIn: "Check-in" },
    buildPicture: {
      title: "Xây dựng bức tranh sức khỏe tinh thần của bạn",
      description: "Hãy check-in thêm vài lần nữa trong tuần này để mở khóa những thông tin cá nhân hóa về các khuôn mẫu của bạn.",
    },
    moodDipped: {
      title: "Tâm trạng của bạn gần đây đã giảm sút",
      description: "Có những ngày khó khăn cũng không sao. Hãy cân nhắc chia sẻ với ai đó hoặc thử một bài tập giúp bình tĩnh lại.",
    },
    streak: (n) => ({
      title: `Chuỗi check-in ${n} ngày liên tiếp!`,
      description: "Sự kiên trì thật tuyệt vời! Suy ngẫm thường xuyên là một thói quen mạnh mẽ cho sức khỏe tinh thần.",
    }),
    worstDay: (day) => ({
      title: `${day} thường khó khăn hơn`,
      description: `Tâm trạng của bạn thường giảm vào mỗi ${day}. Hãy dành thời gian chăm sóc bản thân vào ngày đó.`,
    }),
    keepBuilding: {
      title: "Tiếp tục xây dựng sự tự nhận thức",
      description: "Bạn đang tiến bộ. Hãy tiếp tục check-in để hiểu bản thân sâu sắc hơn.",
    },
  },
  th: {
    dayNames: ["วันอาทิตย์", "วันจันทร์", "วันอังคาร", "วันพุธ", "วันพฤหัสบดี", "วันศุกร์", "วันเสาร์"],
    actionLabels: { checkInNow: "เช็คอินตอนนี้", talkItThrough: "พูดคุยเรื่องนี้", browseSkills: "สำรวจทักษะ", checkIn: "เช็คอิน" },
    buildPicture: {
      title: "สร้างภาพรวมสุขภาพใจของคุณ",
      description: "เช็คอินอีกสักสองสามครั้งในสัปดาห์นี้ เพื่อปลดล็อกข้อมูลเชิงลึกส่วนบุคคลเกี่ยวกับรูปแบบของคุณ",
    },
    moodDipped: {
      title: "อารมณ์ของคุณตกลงเมื่อไม่นานนี้",
      description: "การมีวันที่ยากลำบากเป็นเรื่องปกติ ลองพูดคุยกับใครสักคนหรือลองทำแบบฝึกหัดผ่อนคลายดู",
    },
    streak: (n) => ({
      title: `เช็คอินต่อเนื่อง ${n} วันแล้ว!`,
      description: "ความสม่ำเสมอที่ยอดเยี่ยม! การใคร่ครวญอย่างสม่ำเสมอเป็นนิสัยที่ทรงพลังต่อสุขภาพใจ",
    }),
    worstDay: (day) => ({
      title: `${day}มักเป็นวันที่ยากขึ้น`,
      description: `อารมณ์ของคุณมักจะดิ่งลงทุก${day} ลองดูแลตัวเองเป็นพิเศษในวันนั้น`,
    }),
    keepBuilding: {
      title: "สร้างความตระหนักรู้ในตัวเองต่อไป",
      description: "คุณกำลังก้าวหน้า เช็คอินต่อไปเพื่อเข้าใจตัวเองให้ลึกซึ้งยิ่งขึ้น",
    },
  },
  pl: {
    dayNames: ["niedziela", "poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota"],
    actionLabels: { checkInNow: "Zrób check-in teraz", talkItThrough: "Porozmawiaj o tym", browseSkills: "Przeglądaj umiejętności", checkIn: "Zrób check-in" },
    buildPicture: {
      title: "Zbuduj obraz swojego dobrostanu",
      description: "Zrób jeszcze kilka check-inów w tym tygodniu, aby odblokować spersonalizowane wnioski o swoich wzorcach.",
    },
    moodDipped: {
      title: "Twój nastrój ostatnio się pogorszył",
      description: "To w porządku mieć trudne dni. Rozważ rozmowę z kimś lub wypróbowanie ćwiczenia uspokajającego.",
    },
    streak: (n) => ({
      title: `${n} dni check-inów z rzędu!`,
      description: "Niesamowita regularność! Regularna refleksja to potężny nawyk dla dobrego samopoczucia.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} bywa trudniejszy`,
      description: `Twój nastrój często spada w ${day}. Zaplanuj sobie tego dnia trochę troski o siebie.`,
    }),
    keepBuilding: {
      title: "Rozwijaj dalej swoją samoświadomość",
      description: "Robisz postępy. Rób check-iny dalej, aby lepiej zrozumieć samego siebie.",
    },
  },
  uk: {
    dayNames: ["неділя", "понеділок", "вівторок", "середа", "четвер", "п'ятниця", "субота"],
    actionLabels: { checkInNow: "Зроби чек-ін зараз", talkItThrough: "Поговори про це", browseSkills: "Переглянь навички", checkIn: "Зроби чек-ін" },
    buildPicture: {
      title: "Формуй картину свого самопочуття",
      description: "Зроби ще кілька чек-інів цього тижня, щоб розкрити персоналізовані висновки про свої закономірності.",
    },
    moodDipped: {
      title: "Твій настрій нещодавно погіршився",
      description: "Це нормально — мати важкі дні. Подумай про розмову з кимось або спробуй заспокійливу вправу.",
    },
    streak: (n) => ({
      title: `${n} днів чек-інів поспіль!`,
      description: "Чудова послідовність! Регулярна рефлексія — потужна звичка для самопочуття.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} часто буває важчим`,
      description: `Твій настрій часто падає в ${day}. Заплануй на цей день трохи турботи про себе.`,
    }),
    keepBuilding: {
      title: "Продовжуй розвивати самоусвідомлення",
      description: "Ти прогресуєш. Продовжуй робити чек-іни, щоб глибше зрозуміти себе.",
    },
  },
  ru: {
    dayNames: ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"],
    actionLabels: { checkInNow: "Сделать чек-ин сейчас", talkItThrough: "Обсудить это", browseSkills: "Просмотреть навыки", checkIn: "Сделать чек-ин" },
    buildPicture: {
      title: "Собери картину своего самочувствия",
      description: "Сделай ещё несколько чек-инов на этой неделе, чтобы открыть персональные выводы о своих закономерностях.",
    },
    moodDipped: {
      title: "Твоё настроение недавно снизилось",
      description: "Это нормально — переживать трудные дни. Попробуй поговорить с кем-то или сделать успокаивающее упражнение.",
    },
    streak: (n) => ({
      title: `${n} дней чек-инов подряд!`,
      description: "Потрясающая последовательность! Регулярная рефлексия — мощная привычка для самочувствия.",
    }),
    worstDay: (day) => ({
      title: `${day.charAt(0).toUpperCase() + day.slice(1)} часто бывает тяжелее`,
      description: `Твоё настроение часто снижается в ${day}. Запланируй на этот день немного заботы о себе.`,
    }),
    keepBuilding: {
      title: "Продолжай развивать самоосознанность",
      description: "Ты прогрессируешь. Продолжай делать чек-ины, чтобы глубже понять себя.",
    },
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase credentials not configured");
    }

    // Get the user from the auth header
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Cryptographically verify the JWT against Supabase auth (never trust unsigned claims)
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseAuth = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = claimsData.claims.sub as string;

    const reqBody = await req.json().catch(() => ({}));
    const language = typeof reqBody?.language === "string" ? reqBody.language : undefined;
    const fallbackText = FALLBACK_TEXT[language ?? ""] ?? FALLBACK_TEXT.en;

    const insightsDenied = await requireAiConsent(supabaseAdmin, userId, "personalization", corsHeaders);
    if (insightsDenied) return insightsDenied;

    // Per-user rate limit (AI gateway)
    const gaiIp = ipPrefixFromRequest(req);
    const gaiRlUser = await checkRateLimit(`generate-ai-insights:user:${userId}`, 5, 3600);
    const gaiRlIp = await checkRateLimit(`generate-ai-insights:ip:${gaiIp}`, 20, 3600);
    if (!gaiRlUser.allowed || !gaiRlIp.allowed) {
      return new Response(JSON.stringify({ error: "Too many requests" }), {
        status: 429,
        headers: {
          ...corsHeaders, "Content-Type": "application/json",
          "Retry-After": String(Math.max(gaiRlUser.retryAfter, gaiRlIp.retryAfter)),
        },
      });
    }


    // Check if we already generated insights today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { data: existingInsights } = await supabaseAdmin
      .from('ai_insights')
      .select('id, created_at')
      .eq('user_id', userId)
      .gte('created_at', today.toISOString())
      .limit(1);

    if (existingInsights && existingInsights.length > 0) {
      return new Response(JSON.stringify({ 
        message: "Insights already generated today",
        skipped: true 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch user data for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [
      { data: checkIns },
      { data: profile },
      { data: trackProgress },
      { data: moduleCompletions },
      { data: skillPractice }
    ] = await Promise.all([
      supabaseAdmin
        .from('check_ins')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: false }),
      supabaseAdmin
        .from('profiles')
        .select('onboarding_goals, support_goals')
        .eq('id', userId)
        .single(),
      supabaseAdmin
        .from('user_track_progress')
        .select('track_id, is_active, pacing_mode')
        .eq('user_id', userId),
      supabaseAdmin
        .from('module_completions')
        .select('module_id, completed_at')
        .eq('user_id', userId)
        .gte('completed_at', thirtyDaysAgo.toISOString()),
      supabaseAdmin
        .from('user_tool_entries')
        .select('tool_type, created_at')
        .eq('user_id', userId)
        .gte('created_at', thirtyDaysAgo.toISOString())
    ]);

    // Analyze patterns locally first
    const patterns = analyzePatterns(checkIns || [], fallbackText.dayNames);
    
    // Fetch cohort data for "users like you" insights
    // Privacy: never read other people's check-ins to build someone's insights.
    const cohortData = null;

    // Build AI prompt
    const userDataSummary = buildUserDataSummary(
      checkIns || [],
      patterns,
      profile,
      trackProgress || [],
      moduleCompletions || [],
      skillPractice || [],
      cohortData
    );

    // Generate AI insights
    const systemPrompt = `You are a mental wellness AI assistant that generates personalized, empathetic insights for users.
    
Based on the user's data, generate 2-4 insights. Each insight should be one of these types:
- prediction: Pattern-based forecasts (e.g., "Your stress tends to rise on Mondays")
- intervention: Actionable suggestions when issues detected (e.g., "Try a breathing exercise")
- cohort: "Users like you" comparisons when helpful (e.g., "78% of users with similar goals found journaling helpful")
- warning: Gentle alerts about concerning trends (e.g., "Your mood has dipped 3 days in a row")
- celebration: Positive milestone acknowledgments (e.g., "Great week - 7 check-ins!")
- milestone: Progress achievements (e.g., "You've completed 5 modules this month!")
- connection: Linking skills to outcomes (e.g., "Your mood improves after grounding exercises")

Rules:
- Be warm, supportive, and non-clinical - speak like a caring friend
- Keep titles under 50 characters
- Keep descriptions under 120 characters
- Include actionable suggestions when possible
- High priority for warnings, medium for interventions/predictions, low for celebrations/milestones
- Set appropriate action URLs: /check-in, /tracks, /skill-library, /support-chat, /circles
- Generate warning insights if mood declining 3+ days OR stress consistently above 7
- Generate celebration insights for streaks, completions, and improvements
- Reference specific patterns in the data (days, times, feelings)
- When mentioning skills, use specific skill names if available
- Avoid generic advice - be specific to the user's situation

Respond with ONLY valid JSON array:
[
  {
    "insight_type": "prediction|intervention|cohort|warning|celebration|milestone|connection",
    "title": "Short insight title",
    "description": "Brief explanation with actionable advice",
    "priority": "high|medium|low",
    "category": "mood|stress|consistency|progress|social|skill",
    "actionUrl": "/tracks",
    "actionLabel": "Explore Tracks",
    "confidence": 0.85,
    "icon": "Brain|Lightbulb|Users|AlertTriangle|Sparkles|TrendingUp|Calendar|Target|Zap"
  }
]` + buildLanguageInstruction(language, "\"title\" and \"description\" are shown to the user and must be in that language; keep every other field exactly as specified, in English.");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userDataSummary },
        ],
      }),
    });

    if (!response.ok) {
      console.error("AI request failed:", response.status);
      // Generate fallback insights
      const fallbackInsights = generateFallbackInsights(patterns, checkIns || [], fallbackText);
      await saveInsights(supabaseAdmin, userId, fallbackInsights);
      return new Response(JSON.stringify({ 
        insights: fallbackInsights,
        source: 'fallback'
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = aiData.choices?.[0]?.message?.content || '';

    // Parse AI response
    let generatedInsights: GeneratedInsight[] = [];
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        generatedInsights = parsed.map((item: any) => ({
          insight_type: item.insight_type,
          insight_data: {
            title: item.title,
            description: item.description,
            actionUrl: item.actionUrl,
            actionLabel: item.actionLabel,
            category: item.category,
            priority: item.priority,
            icon: getIconForType(item.insight_type),
          },
          confidence: item.confidence || 0.7,
          expires_at: getExpirationDate(item.insight_type),
        }));
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      generatedInsights = generateFallbackInsights(patterns, checkIns || [], fallbackText);
    }

    if (generatedInsights.length === 0) {
      generatedInsights = generateFallbackInsights(patterns, checkIns || [], fallbackText);
    }

    // Save insights to database
    await saveInsights(supabaseAdmin, userId, generatedInsights);

    return new Response(JSON.stringify({ 
      insights: generatedInsights,
      source: 'ai'
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error: unknown) {
    console.error("Error generating insights:", error);
    return new Response(JSON.stringify({
      error: "Unable to generate insights. Please try again later."
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

// Pattern analysis function
function analyzePatterns(checkIns: CheckIn[], dayNames: string[]) {
  if (checkIns.length < 3) {
    return { insufficient: true };
  }

  // A Moment reflection (check_ins.entry_type === 'moment') routinely has no
  // mood recorded, unlike an ordinary check-in -- every mood-based stat
  // below is computed over entries that actually have one, not over every
  // entry with a missing value silently coerced to 0.
  const moodCheckIns = checkIns.filter((c): c is CheckIn & { mood_int: number } => typeof c.mood_int === 'number');

  const dayMoods: Record<number, number[]> = {};

  moodCheckIns.forEach(c => {
    const day = new Date(c.created_at).getDay();
    if (!dayMoods[day]) dayMoods[day] = [];
    dayMoods[day].push(c.mood_int);
  });

  // Find best and worst days
  let bestDay = -1, worstDay = -1;
  let bestAvg = 0, worstAvg = 10;

  Object.entries(dayMoods).forEach(([day, moods]) => {
    if (moods.length >= 2) {
      const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
      if (avg > bestAvg) {
        bestAvg = avg;
        bestDay = parseInt(day);
      }
      if (avg < worstAvg) {
        worstAvg = avg;
        worstDay = parseInt(day);
      }
    }
  });

  // Calculate mood trend (last 7 days vs previous 7 days)
  const recentCheckIns = moodCheckIns.slice(0, Math.min(7, moodCheckIns.length));
  const olderCheckIns = moodCheckIns.slice(7, Math.min(14, moodCheckIns.length));
  
  const recentAvg = recentCheckIns.length > 0 
    ? recentCheckIns.reduce((a, c) => a + c.mood_int, 0) / recentCheckIns.length 
    : 0;
  const olderAvg = olderCheckIns.length > 0 
    ? olderCheckIns.reduce((a, c) => a + c.mood_int, 0) / olderCheckIns.length 
    : recentAvg;
  
  const moodTrend = recentAvg > olderAvg + 0.5 ? 'improving' 
    : recentAvg < olderAvg - 0.5 ? 'declining' 
    : 'stable';

  // Check for declining streak
  const last3Days = recentCheckIns.slice(0, 3);
  const decliningStreak = last3Days.length === 3 && 
    last3Days.every((c, i) => i === 0 || c.mood_int <= last3Days[i-1].mood_int) &&
    last3Days[0].mood_int < last3Days[2].mood_int;

  // Analyze feeling tags
  const allTags: string[] = [];
  checkIns.forEach(c => {
    if (c.feeling_tags) allTags.push(...c.feeling_tags);
  });
  
  const tagCounts: Record<string, number> = {};
  allTags.forEach(tag => {
    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
  });

  const topTags = Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)
    .map(([tag]) => tag);

  // Calculate averages
  const stressCheckIns = checkIns.filter((c): c is CheckIn & { stress_int: number } => typeof c.stress_int === 'number');
  const avgMood = moodCheckIns.length > 0 ? moodCheckIns.reduce((a, c) => a + c.mood_int, 0) / moodCheckIns.length : null;
  const avgStress = stressCheckIns.length > 0 ? stressCheckIns.reduce((a, c) => a + c.stress_int, 0) / stressCheckIns.length : null;

  // Check-in streak
  const streak = calculateStreak(checkIns);

  return {
    insufficient: false,
    bestDay: bestDay >= 0 ? { day: dayNames[bestDay], avg: bestAvg } : null,
    worstDay: worstDay >= 0 && worstDay !== bestDay ? { day: dayNames[worstDay], avg: worstAvg } : null,
    moodTrend,
    decliningStreak,
    topTags,
    avgMood,
    avgStress,
    checkInCount: checkIns.length,
    streak,
  };
}

function calculateStreak(checkIns: CheckIn[]): number {
  if (checkIns.length === 0) return 0;
  
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const dateStr = checkDate.toDateString();
    
    const hasCheckIn = checkIns.some(c => 
      new Date(c.created_at).toDateString() === dateStr
    );
    
    if (hasCheckIn) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  
  return streak;
}

async function fetchCohortData(supabase: any, goals: string[], userId: string) {
  if (!goals || goals.length === 0) {
    return null;
  }

  try {
    // Find users with similar goals who have improved.
    // Privacy: only select fields strictly required for aggregation. // never log or return raw per-user data. Minimum cohort size = 5.
    const { data: similarUsers } = await supabase
      .from('profiles')
      .select('id, onboarding_goals')
      .neq('id', userId)
      .limit(100);

    if (!similarUsers || similarUsers.length === 0) {
      return null;
    }

    // Filter users with at least one matching goal
    const matchingUsers = similarUsers.filter((u: any) =>
      u.onboarding_goals?.some((g: string) => goals.includes(g))
    );

    if (matchingUsers.length < 5) {
      return null;
    }

    // Get their recent check-ins (mood only) to compute aggregate average.
    const userIds = matchingUsers.slice(0, 50).map((u: any) => u.id);

    const { data: cohortCheckIns } = await supabase
      .from('check_ins')
      .select('mood_int')
      .in('user_id', userIds)
      .gte('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString());

    if (!cohortCheckIns || cohortCheckIns.length < 5) {
      return null;
    }

    // Calculate average mood for cohort (aggregate only). A shared Moment
    // reflection routinely has no mood recorded -- average over entries
    // that have one, not over every entry with a missing value coerced to
    // 0.
    const cohortMoodValues = cohortCheckIns.map((c: any) => c.mood_int).filter((v: unknown): v is number => typeof v === 'number');
    const cohortAvgMood = cohortMoodValues.length > 0
      ? cohortMoodValues.reduce((a: number, v: number) => a + v, 0) / cohortMoodValues.length
      : null;

    // Get popular tracks among cohort (aggregate only)
    const { data: cohortTracks } = await supabase
      .from('user_track_progress')
      .select('track_id')
      .in('user_id', userIds)
      .eq('is_active', true);

    const trackCounts: Record<string, number> = {};
    cohortTracks?.forEach((t: any) => {
      trackCounts[t.track_id] = (trackCounts[t.track_id] || 0) + 1;
    });

    const popularTrackId = Object.entries(trackCounts)
      .sort(([, a], [, b]) => b - a)[0]?.[0];

    return {
      cohortSize: matchingUsers.length,
      avgMood: cohortAvgMood,
      popularTrackId,
      engagementRate: cohortCheckIns.length / (matchingUsers.length * 14),
    };
  } catch (error) {
    console.error("Error fetching cohort data:", error);
    return null;
  }
}

function buildUserDataSummary(
  checkIns: CheckIn[],
  patterns: any,
  profile: any,
  trackProgress: any[],
  moduleCompletions: any[],
  skillPractice: any[],
  cohortData: any
) {
  const goals = profile?.onboarding_goals?.join(', ') || 'not specified';
  const activeTracks = trackProgress.filter(t => t.is_active).length;
  const completedModules = moduleCompletions.length;
  const skillPracticeCount = skillPractice.length;

  let summary = `User Profile:
- Goals: ${goals}
- Check-ins (30 days): ${checkIns.length}
- Active tracks: ${activeTracks}
- Modules completed (30 days): ${completedModules}
- Skill practices (30 days): ${skillPracticeCount}

`;

  if (!patterns.insufficient) {
    summary += `Patterns Detected:
- Average mood: ${patterns.avgMood?.toFixed(1) || 'N/A'}/10
- Average stress: ${patterns.avgStress?.toFixed(1) || 'N/A'}/10
- Mood trend: ${patterns.moodTrend}
- Current streak: ${patterns.streak} days
- Declining for 3+ days: ${patterns.decliningStreak ? 'Yes' : 'No'}
`;
    
    if (patterns.bestDay) {
      summary += `- Best day: ${patterns.bestDay.day} (avg mood: ${patterns.bestDay.avg.toFixed(1)})\n`;
    }
    if (patterns.worstDay) {
      summary += `- Challenging day: ${patterns.worstDay.day} (avg mood: ${patterns.worstDay.avg.toFixed(1)})\n`;
    }
    if (patterns.topTags.length > 0) {
      summary += `- Common feelings: ${patterns.topTags.join(', ')}\n`;
    }
  } else {
    summary += `Not enough data for pattern analysis (only ${checkIns.length} check-ins).\n`;
  }

  if (cohortData) {
    summary += `
Cohort Comparison (users with similar goals):
- Cohort size: ${cohortData.cohortSize} users
- Cohort avg mood: ${cohortData.avgMood?.toFixed(1) || 'N/A'}
- Engagement rate: ${(cohortData.engagementRate * 100).toFixed(0)}%
`;
  }

  return summary;
}

function generateFallbackInsights(patterns: any, checkIns: CheckIn[], fallbackText: FallbackTexts): GeneratedInsight[] {
  const insights: GeneratedInsight[] = [];

  if (patterns.insufficient) {
    insights.push({
      insight_type: 'intervention',
      insight_data: {
        title: fallbackText.buildPicture.title,
        description: fallbackText.buildPicture.description,
        actionUrl: '/check-in',
        actionLabel: fallbackText.actionLabels.checkInNow,
        category: 'consistency',
        priority: 'medium',
        icon: 'Lightbulb',
      },
      confidence: 0.9,
      expires_at: getExpirationDate('intervention'),
    });
    return insights;
  }

  // Warning for declining mood
  if (patterns.decliningStreak) {
    insights.push({
      insight_type: 'warning',
      insight_data: {
        title: fallbackText.moodDipped.title,
        description: fallbackText.moodDipped.description,
        actionUrl: '/support-chat',
        actionLabel: fallbackText.actionLabels.talkItThrough,
        category: 'mood',
        priority: 'high',
        icon: 'AlertTriangle',
      },
      confidence: 0.85,
      expires_at: getExpirationDate('warning'),
    });
  }

  // Celebration for streak
  if (patterns.streak >= 7) {
    const streakText = fallbackText.streak(patterns.streak);
    insights.push({
      insight_type: 'celebration',
      insight_data: {
        title: streakText.title,
        description: streakText.description,
        category: 'consistency',
        priority: 'low',
        icon: 'Sparkles',
      },
      confidence: 1.0,
      expires_at: getExpirationDate('celebration'),
    });
  }

  // Pattern prediction
  if (patterns.worstDay) {
    const worstDayText = fallbackText.worstDay(patterns.worstDay.day);
    insights.push({
      insight_type: 'prediction',
      insight_data: {
        title: worstDayText.title,
        description: worstDayText.description,
        actionUrl: '/skill-library',
        actionLabel: fallbackText.actionLabels.browseSkills,
        category: 'mood',
        priority: 'medium',
        icon: 'Calendar',
      },
      confidence: 0.75,
      expires_at: getExpirationDate('prediction'),
    });
  }

  // Default intervention if no other insights
  if (insights.length === 0) {
    insights.push({
      insight_type: 'intervention',
      insight_data: {
        title: fallbackText.keepBuilding.title,
        description: fallbackText.keepBuilding.description,
        actionUrl: '/check-in',
        actionLabel: fallbackText.actionLabels.checkIn,
        category: 'consistency',
        priority: 'low',
        icon: 'TrendingUp',
      },
      confidence: 0.7,
      expires_at: getExpirationDate('intervention'),
    });
  }

  return insights;
}

function getIconForType(type: string): string {
  switch (type) {
    case 'prediction': return 'Brain';
    case 'intervention': return 'Lightbulb';
    case 'cohort': return 'Users';
    case 'warning': return 'AlertTriangle';
    case 'celebration': return 'Sparkles';
    case 'milestone': return 'Target';
    case 'connection': return 'Zap';
    default: return 'Lightbulb';
  }
}

function getExpirationDate(type: string): string {
  const days = type === 'celebration' ? 3 : type === 'warning' ? 2 : 7;
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

async function saveInsights(supabase: any, userId: string, insights: GeneratedInsight[]) {
  const insightsToInsert = insights.map(insight => ({
    user_id: userId,
    insight_type: insight.insight_type,
    insight_data: insight.insight_data,
    confidence: insight.confidence,
    expires_at: insight.expires_at,
    acted_on: false,
    dismissed: false,
  }));

  const { error } = await supabase
    .from('ai_insights')
    .insert(insightsToInsert);

  if (error) {
    console.error("Error saving insights:", error);
    throw error;
  }
}
