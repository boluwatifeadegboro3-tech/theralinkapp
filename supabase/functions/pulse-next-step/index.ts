// Thera Pulse — conversational next-step engine.
// Given the user's most recent pulse answer, returns either a follow-up
// question (with dynamic controls) or a closing action CTA. Uses Lovable AI
// Gateway with a deterministic fallback so the card is never a dead end.
import { THERA_CORE } from "../_shared/thera-persona.ts";
import { createClient } from 'npm:@supabase/supabase-js@2';
import { buildLanguageInstruction } from '../_shared/language-names.ts';
import { checkRateLimit, ipPrefixFromRequest } from '../_shared/rate-limit.ts';
import { getAiConsent, consentAllows } from '../_shared/ai-consent.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type LastResponse = {
  question_key: string;
  question: string;
  answer_value?: number | null;
  answer_label?: string | null;
};

type FollowUp = {
  text: string;
  question_key: string;
  kind: 'scale' | 'buttons' | 'chips';
  options?: { label: string; value?: number; tags?: string[] }[];
  scale?: { min: number; max: number; low: string; high: string };
};

type ClosingAction = {
  label: string;
  route: string;
  kind: 'breathing' | 'reflection' | 'journal' | 'thera' | 'continue';
  copy?: string;
};

type NextStep = { followUp: FollowUp | null; closingAction: ClosingAction };

interface PulseFallbackText {
  moodReasonQuestion: string;
  moodReasonOptions: { label: string; tags: string[] }[];
  stressBodyQuestion: string;
  stressBodyOptions: { label: string; tags: string[] }[];
  energyNeedQuestion: string;
  energyNeedOptions: { label: string; tags: string[] }[];
  defaultClosingLabel: string;
  defaultClosingCopy: string;
  lowClosingLabel: string;
  lowClosingCopy: string;
  highClosingLabel: string;
  highClosingCopy: string;
}

const PULSE_FALLBACK: Record<string, PulseFallbackText> = {
  en: {
    moodReasonQuestion: 'What best describes what is under it?',
    moodReasonOptions: [
      { label: 'Something happened', tags: ['event'] },
      { label: 'Tired body', tags: ['body', 'sleep'] },
      { label: 'A relationship', tags: ['connection'] },
      { label: 'Work / study', tags: ['work'] },
      { label: 'Not sure', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Where do you feel it most right now?',
    stressBodyOptions: [
      { label: 'Chest', tags: ['chest'] },
      { label: 'Shoulders', tags: ['shoulders'] },
      { label: 'Stomach', tags: ['stomach'] },
      { label: 'Head', tags: ['head'] },
      { label: 'Everywhere', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'What would help most in the next hour?',
    energyNeedOptions: [
      { label: 'Rest', tags: ['rest'] },
      { label: 'Movement', tags: ['movement'] },
      { label: 'Food or water', tags: ['fuel'] },
      { label: 'Fresh air', tags: ['outside'] },
      { label: 'Company', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Talk to Thera',
    defaultClosingCopy: 'Want to unpack this together?',
    lowClosingLabel: 'Try a 2-minute reset',
    lowClosingCopy: 'A short reset can soften the intensity.',
    highClosingLabel: 'Capture this in your journal',
    highClosingCopy: 'Worth remembering how this feels.',
  },
  es: {
    moodReasonQuestion: '¿Qué describe mejor lo que hay detrás?',
    moodReasonOptions: [
      { label: 'Algo pasó', tags: ['event'] },
      { label: 'Cuerpo cansado', tags: ['body', 'sleep'] },
      { label: 'Una relación', tags: ['connection'] },
      { label: 'Trabajo / estudio', tags: ['work'] },
      { label: 'No estoy segura', tags: ['unknown'] },
    ],
    stressBodyQuestion: '¿Dónde lo sientes más ahora mismo?',
    stressBodyOptions: [
      { label: 'Pecho', tags: ['chest'] },
      { label: 'Hombros', tags: ['shoulders'] },
      { label: 'Estómago', tags: ['stomach'] },
      { label: 'Cabeza', tags: ['head'] },
      { label: 'En todo el cuerpo', tags: ['diffuse'] },
    ],
    energyNeedQuestion: '¿Qué te ayudaría más en la próxima hora?',
    energyNeedOptions: [
      { label: 'Descanso', tags: ['rest'] },
      { label: 'Movimiento', tags: ['movement'] },
      { label: 'Comida o agua', tags: ['fuel'] },
      { label: 'Aire fresco', tags: ['outside'] },
      { label: 'Compañía', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Hablar con Thera',
    defaultClosingCopy: '¿Quieres que lo analicemos juntos?',
    lowClosingLabel: 'Prueba un reinicio de 2 minutos',
    lowClosingCopy: 'Un breve reinicio puede suavizar la intensidad.',
    highClosingLabel: 'Anótalo en tu diario',
    highClosingCopy: 'Vale la pena recordar cómo se siente esto.',
  },
  fr: {
    moodReasonQuestion: 'Qu\'est-ce qui décrit le mieux ce qu\'il y a derrière ?',
    moodReasonOptions: [
      { label: 'Quelque chose est arrivé', tags: ['event'] },
      { label: 'Corps fatigué', tags: ['body', 'sleep'] },
      { label: 'Une relation', tags: ['connection'] },
      { label: 'Travail / études', tags: ['work'] },
      { label: 'Pas sûr', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Où le ressens-tu le plus en ce moment ?',
    stressBodyOptions: [
      { label: 'Poitrine', tags: ['chest'] },
      { label: 'Épaules', tags: ['shoulders'] },
      { label: 'Estomac', tags: ['stomach'] },
      { label: 'Tête', tags: ['head'] },
      { label: 'Partout', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Qu\'est-ce qui aiderait le plus dans l\'heure qui vient ?',
    energyNeedOptions: [
      { label: 'Repos', tags: ['rest'] },
      { label: 'Mouvement', tags: ['movement'] },
      { label: 'Nourriture ou eau', tags: ['fuel'] },
      { label: 'Air frais', tags: ['outside'] },
      { label: 'Compagnie', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Parler à Thera',
    defaultClosingCopy: 'Envie d\'en parler ensemble ?',
    lowClosingLabel: 'Essaie une pause de 2 minutes',
    lowClosingCopy: 'Une courte pause peut adoucir l\'intensité.',
    highClosingLabel: 'Note-le dans ton journal',
    highClosingCopy: 'Ça vaut la peine de se souvenir de ce ressenti.',
  },
  pt: {
    moodReasonQuestion: 'O que melhor descreve o que está por trás disso?',
    moodReasonOptions: [
      { label: 'Algo aconteceu', tags: ['event'] },
      { label: 'Corpo cansado', tags: ['body', 'sleep'] },
      { label: 'Um relacionamento', tags: ['connection'] },
      { label: 'Trabalho / estudo', tags: ['work'] },
      { label: 'Não tenho certeza', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Onde você sente mais isso agora?',
    stressBodyOptions: [
      { label: 'Peito', tags: ['chest'] },
      { label: 'Ombros', tags: ['shoulders'] },
      { label: 'Estômago', tags: ['stomach'] },
      { label: 'Cabeça', tags: ['head'] },
      { label: 'Em todo lugar', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'O que ajudaria mais na próxima hora?',
    energyNeedOptions: [
      { label: 'Descanso', tags: ['rest'] },
      { label: 'Movimento', tags: ['movement'] },
      { label: 'Comida ou água', tags: ['fuel'] },
      { label: 'Ar fresco', tags: ['outside'] },
      { label: 'Companhia', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Falar com a Thera',
    defaultClosingCopy: 'Quer desvendar isso juntos?',
    lowClosingLabel: 'Experimente uma pausa de 2 minutos',
    lowClosingCopy: 'Uma pequena pausa pode suavizar a intensidade.',
    highClosingLabel: 'Registre isso no seu diário',
    highClosingCopy: 'Vale a pena lembrar como isso se sente.',
  },
  de: {
    moodReasonQuestion: 'Was beschreibt am besten, was dahintersteckt?',
    moodReasonOptions: [
      { label: 'Etwas ist passiert', tags: ['event'] },
      { label: 'Erschöpfter Körper', tags: ['body', 'sleep'] },
      { label: 'Eine Beziehung', tags: ['connection'] },
      { label: 'Arbeit / Studium', tags: ['work'] },
      { label: 'Nicht sicher', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Wo spürst du es gerade am meisten?',
    stressBodyOptions: [
      { label: 'Brust', tags: ['chest'] },
      { label: 'Schultern', tags: ['shoulders'] },
      { label: 'Bauch', tags: ['stomach'] },
      { label: 'Kopf', tags: ['head'] },
      { label: 'Überall', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Was würde in der nächsten Stunde am meisten helfen?',
    energyNeedOptions: [
      { label: 'Ruhe', tags: ['rest'] },
      { label: 'Bewegung', tags: ['movement'] },
      { label: 'Essen oder Wasser', tags: ['fuel'] },
      { label: 'Frische Luft', tags: ['outside'] },
      { label: 'Gesellschaft', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Mit Thera sprechen',
    defaultClosingCopy: 'Willst du das gemeinsam durchgehen?',
    lowClosingLabel: '2-minütige Auszeit versuchen',
    lowClosingCopy: 'Eine kurze Auszeit kann die Intensität mildern.',
    highClosingLabel: 'Halte das in deinem Tagebuch fest',
    highClosingCopy: 'Es lohnt sich, sich an dieses Gefühl zu erinnern.',
  },
  zh: {
    moodReasonQuestion: '什么最能描述背后的原因？',
    moodReasonOptions: [
      { label: '发生了什么事', tags: ['event'] },
      { label: '身体疲惫', tags: ['body', 'sleep'] },
      { label: '一段关系', tags: ['connection'] },
      { label: '工作/学习', tags: ['work'] },
      { label: '不确定', tags: ['unknown'] },
    ],
    stressBodyQuestion: '你现在最能感受到它的地方是？',
    stressBodyOptions: [
      { label: '胸口', tags: ['chest'] },
      { label: '肩膀', tags: ['shoulders'] },
      { label: '胃部', tags: ['stomach'] },
      { label: '头部', tags: ['head'] },
      { label: '全身', tags: ['diffuse'] },
    ],
    energyNeedQuestion: '接下来一小时什么最能帮到你？',
    energyNeedOptions: [
      { label: '休息', tags: ['rest'] },
      { label: '活动一下', tags: ['movement'] },
      { label: '吃点东西或喝水', tags: ['fuel'] },
      { label: '呼吸新鲜空气', tags: ['outside'] },
      { label: '有人陪伴', tags: ['connection'] },
    ],
    defaultClosingLabel: '与Thera聊聊',
    defaultClosingCopy: '想一起梳理一下吗？',
    lowClosingLabel: '试试2分钟重置',
    lowClosingCopy: '短暂的重置能缓和这种强烈的感受。',
    highClosingLabel: '把它记录到日记里',
    highClosingCopy: '值得记住此刻的感受。',
  },
  ar: {
    moodReasonQuestion: 'ما الذي يصف بشكل أفضل ما وراء ذلك؟',
    moodReasonOptions: [
      { label: 'حدث شيء ما', tags: ['event'] },
      { label: 'جسد متعب', tags: ['body', 'sleep'] },
      { label: 'علاقة ما', tags: ['connection'] },
      { label: 'العمل / الدراسة', tags: ['work'] },
      { label: 'لست متأكدًا', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'أين تشعر به أكثر الآن؟',
    stressBodyOptions: [
      { label: 'الصدر', tags: ['chest'] },
      { label: 'الكتفين', tags: ['shoulders'] },
      { label: 'المعدة', tags: ['stomach'] },
      { label: 'الرأس', tags: ['head'] },
      { label: 'في كل مكان', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'ما الذي سيساعدك أكثر في الساعة القادمة؟',
    energyNeedOptions: [
      { label: 'الراحة', tags: ['rest'] },
      { label: 'الحركة', tags: ['movement'] },
      { label: 'طعام أو ماء', tags: ['fuel'] },
      { label: 'هواء نقي', tags: ['outside'] },
      { label: 'رفقة', tags: ['connection'] },
    ],
    defaultClosingLabel: 'تحدث مع ثيرا',
    defaultClosingCopy: 'هل تريد أن نستكشف هذا معًا؟',
    lowClosingLabel: 'جرّب إعادة ضبط لمدة دقيقتين',
    lowClosingCopy: 'إعادة الضبط القصيرة يمكن أن تخفف من شدة الشعور.',
    highClosingLabel: 'دوّن هذا في يومياتك',
    highClosingCopy: 'يستحق أن تتذكر هذا الشعور.',
  },
  hi: {
    moodReasonQuestion: 'इसके पीछे क्या है, इसे सबसे अच्छा क्या दर्शाता है?',
    moodReasonOptions: [
      { label: 'कुछ हुआ', tags: ['event'] },
      { label: 'थका हुआ शरीर', tags: ['body', 'sleep'] },
      { label: 'एक रिश्ता', tags: ['connection'] },
      { label: 'काम / पढ़ाई', tags: ['work'] },
      { label: 'पता नहीं', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'अभी आप इसे सबसे ज़्यादा कहाँ महसूस करते हैं?',
    stressBodyOptions: [
      { label: 'छाती', tags: ['chest'] },
      { label: 'कंधे', tags: ['shoulders'] },
      { label: 'पेट', tags: ['stomach'] },
      { label: 'सिर', tags: ['head'] },
      { label: 'हर जगह', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'अगले एक घंटे में सबसे ज़्यादा क्या मदद करेगा?',
    energyNeedOptions: [
      { label: 'आराम', tags: ['rest'] },
      { label: 'हलचल', tags: ['movement'] },
      { label: 'भोजन या पानी', tags: ['fuel'] },
      { label: 'ताज़ी हवा', tags: ['outside'] },
      { label: 'साथ', tags: ['connection'] },
    ],
    defaultClosingLabel: 'थेरा से बात करें',
    defaultClosingCopy: 'क्या आप इसे साथ मिलकर समझना चाहते हैं?',
    lowClosingLabel: '2-मिनट का रीसेट आज़माएं',
    lowClosingCopy: 'एक छोटा रीसेट तीव्रता को कम कर सकता है।',
    highClosingLabel: 'इसे अपनी डायरी में लिखें',
    highClosingCopy: 'यह याद रखने लायक है कि यह कैसा महसूस होता है।',
  },
  ja: {
    moodReasonQuestion: 'その背景を最もよく表すのはどれですか？',
    moodReasonOptions: [
      { label: '何かが起きた', tags: ['event'] },
      { label: '体が疲れている', tags: ['body', 'sleep'] },
      { label: '人間関係', tags: ['connection'] },
      { label: '仕事・勉強', tags: ['work'] },
      { label: 'よくわからない', tags: ['unknown'] },
    ],
    stressBodyQuestion: '今、それを最も感じる場所はどこですか？',
    stressBodyOptions: [
      { label: '胸', tags: ['chest'] },
      { label: '肩', tags: ['shoulders'] },
      { label: 'お腹', tags: ['stomach'] },
      { label: '頭', tags: ['head'] },
      { label: '全身', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'この後1時間で一番助けになりそうなことは？',
    energyNeedOptions: [
      { label: '休息', tags: ['rest'] },
      { label: '体を動かす', tags: ['movement'] },
      { label: '食事や水分', tags: ['fuel'] },
      { label: '外の空気', tags: ['outside'] },
      { label: '誰かと一緒にいる', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Theraと話す',
    defaultClosingCopy: '一緒に紐解いてみませんか？',
    lowClosingLabel: '2分間のリセットを試す',
    lowClosingCopy: '短いリセットで強さが和らぐことがあります。',
    highClosingLabel: '日記に書き留める',
    highClosingCopy: 'この感覚を覚えておく価値があります。',
  },
  ko: {
    moodReasonQuestion: '그 아래에 있는 것을 가장 잘 설명하는 건 무엇인가요?',
    moodReasonOptions: [
      { label: '어떤 일이 있었어요', tags: ['event'] },
      { label: '몸이 지쳤어요', tags: ['body', 'sleep'] },
      { label: '인간관계', tags: ['connection'] },
      { label: '일 / 공부', tags: ['work'] },
      { label: '잘 모르겠어요', tags: ['unknown'] },
    ],
    stressBodyQuestion: '지금 그것을 가장 많이 느끼는 곳은 어디인가요?',
    stressBodyOptions: [
      { label: '가슴', tags: ['chest'] },
      { label: '어깨', tags: ['shoulders'] },
      { label: '배', tags: ['stomach'] },
      { label: '머리', tags: ['head'] },
      { label: '온몸', tags: ['diffuse'] },
    ],
    energyNeedQuestion: '다음 한 시간 동안 가장 도움이 될 것은?',
    energyNeedOptions: [
      { label: '휴식', tags: ['rest'] },
      { label: '움직이기', tags: ['movement'] },
      { label: '음식이나 물', tags: ['fuel'] },
      { label: '바깥 공기', tags: ['outside'] },
      { label: '함께 있어줄 사람', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Thera와 이야기하기',
    defaultClosingCopy: '함께 풀어볼까요?',
    lowClosingLabel: '2분 리셋 해보기',
    lowClosingCopy: '짧은 리셋이 강한 감정을 누그러뜨릴 수 있어요.',
    highClosingLabel: '일기에 기록하기',
    highClosingCopy: '이 느낌은 기억해둘 가치가 있어요.',
  },
  tr: {
    moodReasonQuestion: 'Bunun altında yatanı en iyi ne tanımlıyor?',
    moodReasonOptions: [
      { label: 'Bir şey oldu', tags: ['event'] },
      { label: 'Yorgun beden', tags: ['body', 'sleep'] },
      { label: 'Bir ilişki', tags: ['connection'] },
      { label: 'İş / okul', tags: ['work'] },
      { label: 'Emin değilim', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Şu anda en çok nerede hissediyorsun?',
    stressBodyOptions: [
      { label: 'Göğüs', tags: ['chest'] },
      { label: 'Omuzlar', tags: ['shoulders'] },
      { label: 'Mide', tags: ['stomach'] },
      { label: 'Baş', tags: ['head'] },
      { label: 'Her yerde', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Önümüzdeki bir saatte en çok ne yardımcı olur?',
    energyNeedOptions: [
      { label: 'Dinlenmek', tags: ['rest'] },
      { label: 'Hareket', tags: ['movement'] },
      { label: 'Yemek veya su', tags: ['fuel'] },
      { label: 'Temiz hava', tags: ['outside'] },
      { label: 'Eşlik', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Thera ile konuş',
    defaultClosingCopy: 'Bunu birlikte çözmek ister misin?',
    lowClosingLabel: '2 dakikalık sıfırlamayı dene',
    lowClosingCopy: 'Kısa bir sıfırlama yoğunluğu yumuşatabilir.',
    highClosingLabel: 'Bunu günlüğüne yaz',
    highClosingCopy: 'Bu hissi hatırlamaya değer.',
  },
  it: {
    moodReasonQuestion: 'Cosa descrive meglio cosa c\'è sotto?',
    moodReasonOptions: [
      { label: 'È successo qualcosa', tags: ['event'] },
      { label: 'Corpo stanco', tags: ['body', 'sleep'] },
      { label: 'Una relazione', tags: ['connection'] },
      { label: 'Lavoro / studio', tags: ['work'] },
      { label: 'Non sono sicuro', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Dove lo senti di più in questo momento?',
    stressBodyOptions: [
      { label: 'Petto', tags: ['chest'] },
      { label: 'Spalle', tags: ['shoulders'] },
      { label: 'Stomaco', tags: ['stomach'] },
      { label: 'Testa', tags: ['head'] },
      { label: 'Ovunque', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Cosa aiuterebbe di più nella prossima ora?',
    energyNeedOptions: [
      { label: 'Riposo', tags: ['rest'] },
      { label: 'Movimento', tags: ['movement'] },
      { label: 'Cibo o acqua', tags: ['fuel'] },
      { label: 'Aria fresca', tags: ['outside'] },
      { label: 'Compagnia', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Parla con Thera',
    defaultClosingCopy: 'Vuoi analizzarlo insieme?',
    lowClosingLabel: 'Prova un reset di 2 minuti',
    lowClosingCopy: 'Un breve reset può attenuare l\'intensità.',
    highClosingLabel: 'Annotalo nel tuo diario',
    highClosingCopy: 'Vale la pena ricordare come ci si sente.',
  },
  nl: {
    moodReasonQuestion: 'Wat beschrijft het beste wat eronder zit?',
    moodReasonOptions: [
      { label: 'Er is iets gebeurd', tags: ['event'] },
      { label: 'Vermoeid lichaam', tags: ['body', 'sleep'] },
      { label: 'Een relatie', tags: ['connection'] },
      { label: 'Werk / studie', tags: ['work'] },
      { label: 'Weet niet zeker', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Waar voel je het nu het meest?',
    stressBodyOptions: [
      { label: 'Borst', tags: ['chest'] },
      { label: 'Schouders', tags: ['shoulders'] },
      { label: 'Maag', tags: ['stomach'] },
      { label: 'Hoofd', tags: ['head'] },
      { label: 'Overal', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Wat zou het komende uur het meeste helpen?',
    energyNeedOptions: [
      { label: 'Rust', tags: ['rest'] },
      { label: 'Beweging', tags: ['movement'] },
      { label: 'Eten of water', tags: ['fuel'] },
      { label: 'Frisse lucht', tags: ['outside'] },
      { label: 'Gezelschap', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Praat met Thera',
    defaultClosingCopy: 'Wil je dit samen uitpluizen?',
    lowClosingLabel: 'Probeer een reset van 2 minuten',
    lowClosingCopy: 'Een korte reset kan de intensiteit verzachten.',
    highClosingLabel: 'Leg dit vast in je dagboek',
    highClosingCopy: 'Het is de moeite waard om te onthouden hoe dit voelt.',
  },
  id: {
    moodReasonQuestion: 'Apa yang paling menggambarkan penyebabnya?',
    moodReasonOptions: [
      { label: 'Ada sesuatu yang terjadi', tags: ['event'] },
      { label: 'Tubuh lelah', tags: ['body', 'sleep'] },
      { label: 'Sebuah hubungan', tags: ['connection'] },
      { label: 'Kerja / belajar', tags: ['work'] },
      { label: 'Tidak yakin', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Di mana kamu paling merasakannya sekarang?',
    stressBodyOptions: [
      { label: 'Dada', tags: ['chest'] },
      { label: 'Bahu', tags: ['shoulders'] },
      { label: 'Perut', tags: ['stomach'] },
      { label: 'Kepala', tags: ['head'] },
      { label: 'Di mana-mana', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Apa yang paling membantu dalam satu jam ke depan?',
    energyNeedOptions: [
      { label: 'Istirahat', tags: ['rest'] },
      { label: 'Bergerak', tags: ['movement'] },
      { label: 'Makanan atau air', tags: ['fuel'] },
      { label: 'Udara segar', tags: ['outside'] },
      { label: 'Ditemani', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Bicara dengan Thera',
    defaultClosingCopy: 'Ingin membahasnya bersama?',
    lowClosingLabel: 'Coba reset 2 menit',
    lowClosingCopy: 'Reset singkat bisa meredakan intensitasnya.',
    highClosingLabel: 'Catat ini di jurnalmu',
    highClosingCopy: 'Layak diingat bagaimana rasanya ini.',
  },
  vi: {
    moodReasonQuestion: 'Điều gì mô tả đúng nhất nguyên nhân bên dưới?',
    moodReasonOptions: [
      { label: 'Có điều gì đó đã xảy ra', tags: ['event'] },
      { label: 'Cơ thể mệt mỏi', tags: ['body', 'sleep'] },
      { label: 'Một mối quan hệ', tags: ['connection'] },
      { label: 'Công việc / học tập', tags: ['work'] },
      { label: 'Không chắc', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Bạn cảm nhận nó rõ nhất ở đâu lúc này?',
    stressBodyOptions: [
      { label: 'Ngực', tags: ['chest'] },
      { label: 'Vai', tags: ['shoulders'] },
      { label: 'Bụng', tags: ['stomach'] },
      { label: 'Đầu', tags: ['head'] },
      { label: 'Khắp cơ thể', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Điều gì sẽ giúp ích nhất trong giờ tới?',
    energyNeedOptions: [
      { label: 'Nghỉ ngơi', tags: ['rest'] },
      { label: 'Vận động', tags: ['movement'] },
      { label: 'Đồ ăn hoặc nước', tags: ['fuel'] },
      { label: 'Không khí trong lành', tags: ['outside'] },
      { label: 'Có người bên cạnh', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Trò chuyện với Thera',
    defaultClosingCopy: 'Bạn có muốn cùng gỡ rối điều này không?',
    lowClosingLabel: 'Thử đặt lại trong 2 phút',
    lowClosingCopy: 'Một khoảng nghỉ ngắn có thể làm dịu cường độ cảm xúc.',
    highClosingLabel: 'Ghi lại điều này vào nhật ký',
    highClosingCopy: 'Đáng để ghi nhớ cảm giác này.',
  },
  th: {
    moodReasonQuestion: 'อะไรอธิบายสิ่งที่อยู่เบื้องหลังได้ดีที่สุด?',
    moodReasonOptions: [
      { label: 'มีบางอย่างเกิดขึ้น', tags: ['event'] },
      { label: 'ร่างกายเหนื่อยล้า', tags: ['body', 'sleep'] },
      { label: 'ความสัมพันธ์', tags: ['connection'] },
      { label: 'งาน / การเรียน', tags: ['work'] },
      { label: 'ไม่แน่ใจ', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'ตอนนี้คุณรู้สึกได้มากที่สุดที่ไหน?',
    stressBodyOptions: [
      { label: 'หน้าอก', tags: ['chest'] },
      { label: 'ไหล่', tags: ['shoulders'] },
      { label: 'ท้อง', tags: ['stomach'] },
      { label: 'ศีรษะ', tags: ['head'] },
      { label: 'ทั่วร่างกาย', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'อะไรจะช่วยได้มากที่สุดในชั่วโมงถัดไป?',
    energyNeedOptions: [
      { label: 'การพักผ่อน', tags: ['rest'] },
      { label: 'การเคลื่อนไหว', tags: ['movement'] },
      { label: 'อาหารหรือน้ำ', tags: ['fuel'] },
      { label: 'อากาศบริสุทธิ์', tags: ['outside'] },
      { label: 'การมีเพื่อนอยู่ด้วย', tags: ['connection'] },
    ],
    defaultClosingLabel: 'พูดคุยกับ Thera',
    defaultClosingCopy: 'อยากค่อย ๆ คลี่คลายเรื่องนี้ด้วยกันไหม?',
    lowClosingLabel: 'ลองรีเซ็ต 2 นาที',
    lowClosingCopy: 'การรีเซ็ตสั้น ๆ ช่วยลดความรุนแรงของความรู้สึกได้',
    highClosingLabel: 'บันทึกสิ่งนี้ไว้ในไดอารีของคุณ',
    highClosingCopy: 'ความรู้สึกนี้ควรค่าแก่การจดจำ',
  },
  pl: {
    moodReasonQuestion: 'Co najlepiej opisuje to, co się za tym kryje?',
    moodReasonOptions: [
      { label: 'Coś się wydarzyło', tags: ['event'] },
      { label: 'Zmęczone ciało', tags: ['body', 'sleep'] },
      { label: 'Relacja', tags: ['connection'] },
      { label: 'Praca / nauka', tags: ['work'] },
      { label: 'Nie jestem pewien', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Gdzie czujesz to najbardziej w tej chwili?',
    stressBodyOptions: [
      { label: 'Klatka piersiowa', tags: ['chest'] },
      { label: 'Ramiona', tags: ['shoulders'] },
      { label: 'Żołądek', tags: ['stomach'] },
      { label: 'Głowa', tags: ['head'] },
      { label: 'Wszędzie', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Co pomogłoby najbardziej w ciągu najbliższej godziny?',
    energyNeedOptions: [
      { label: 'Odpoczynek', tags: ['rest'] },
      { label: 'Ruch', tags: ['movement'] },
      { label: 'Jedzenie lub woda', tags: ['fuel'] },
      { label: 'Świeże powietrze', tags: ['outside'] },
      { label: 'Towarzystwo', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Porozmawiaj z Thera',
    defaultClosingCopy: 'Chcesz to razem rozłożyć na czynniki?',
    lowClosingLabel: 'Wypróbuj 2-minutowy reset',
    lowClosingCopy: 'Krótki reset może złagodzić intensywność.',
    highClosingLabel: 'Zapisz to w swoim dzienniku',
    highClosingCopy: 'Warto zapamiętać, jak to się czuje.',
  },
  uk: {
    moodReasonQuestion: 'Що найкраще описує те, що за цим стоїть?',
    moodReasonOptions: [
      { label: 'Щось сталося', tags: ['event'] },
      { label: 'Втомлене тіло', tags: ['body', 'sleep'] },
      { label: 'Стосунки', tags: ['connection'] },
      { label: 'Робота / навчання', tags: ['work'] },
      { label: 'Не впевнений', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Де ти найбільше це відчуваєш зараз?',
    stressBodyOptions: [
      { label: 'Груди', tags: ['chest'] },
      { label: 'Плечі', tags: ['shoulders'] },
      { label: 'Живіт', tags: ['stomach'] },
      { label: 'Голова', tags: ['head'] },
      { label: 'Всюди', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Що допомогло б найбільше протягом наступної години?',
    energyNeedOptions: [
      { label: 'Відпочинок', tags: ['rest'] },
      { label: 'Рух', tags: ['movement'] },
      { label: 'Їжа або вода', tags: ['fuel'] },
      { label: 'Свіже повітря', tags: ['outside'] },
      { label: 'Компанія', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Поговорити з Thera',
    defaultClosingCopy: 'Хочеш розібратися в цьому разом?',
    lowClosingLabel: 'Спробуй 2-хвилинний перезапуск',
    lowClosingCopy: 'Короткий перезапуск може пом’якшити інтенсивність.',
    highClosingLabel: 'Запиши це у свій щоденник',
    highClosingCopy: 'Варто запам’ятати це відчуття.',
  },
  ru: {
    moodReasonQuestion: 'Что лучше всего описывает то, что за этим стоит?',
    moodReasonOptions: [
      { label: 'Что-то случилось', tags: ['event'] },
      { label: 'Усталое тело', tags: ['body', 'sleep'] },
      { label: 'Отношения', tags: ['connection'] },
      { label: 'Работа / учёба', tags: ['work'] },
      { label: 'Не уверен', tags: ['unknown'] },
    ],
    stressBodyQuestion: 'Где ты чувствуешь это сильнее всего прямо сейчас?',
    stressBodyOptions: [
      { label: 'Грудь', tags: ['chest'] },
      { label: 'Плечи', tags: ['shoulders'] },
      { label: 'Живот', tags: ['stomach'] },
      { label: 'Голова', tags: ['head'] },
      { label: 'Везде', tags: ['diffuse'] },
    ],
    energyNeedQuestion: 'Что помогло бы больше всего в ближайший час?',
    energyNeedOptions: [
      { label: 'Отдых', tags: ['rest'] },
      { label: 'Движение', tags: ['movement'] },
      { label: 'Еда или вода', tags: ['fuel'] },
      { label: 'Свежий воздух', tags: ['outside'] },
      { label: 'Компания', tags: ['connection'] },
    ],
    defaultClosingLabel: 'Поговорить с Thera',
    defaultClosingCopy: 'Хочешь разобрать это вместе?',
    lowClosingLabel: 'Попробуй 2-минутный перезапуск',
    lowClosingCopy: 'Короткий перезапуск может смягчить интенсивность.',
    highClosingLabel: 'Запиши это в дневник',
    highClosingCopy: 'Стоит запомнить это ощущение.',
  },
};

function fallbackFollowUps(language?: string): Record<string, FollowUp> {
  const t = PULSE_FALLBACK[language ?? ""] ?? PULSE_FALLBACK.en;
  return {
    mood_now: {
      text: t.moodReasonQuestion,
      question_key: 'mood_now_reason',
      kind: 'chips',
      options: t.moodReasonOptions,
    },
    stress_now: {
      text: t.stressBodyQuestion,
      question_key: 'stress_body',
      kind: 'chips',
      options: t.stressBodyOptions,
    },
    energy_now: {
      text: t.energyNeedQuestion,
      question_key: 'energy_need',
      kind: 'chips',
      options: t.energyNeedOptions,
    },
  };
}

function defaultClosing(language?: string): ClosingAction {
  const t = PULSE_FALLBACK[language ?? ""] ?? PULSE_FALLBACK.en;
  return { label: t.defaultClosingLabel, route: '/support-chat?from=pulse', kind: 'thera', copy: t.defaultClosingCopy };
}

function pickClosingByAnswer(last: LastResponse, language?: string): ClosingAction {
  const t = PULSE_FALLBACK[language ?? ""] ?? PULSE_FALLBACK.en;
  const v = typeof last.answer_value === 'number' ? last.answer_value : null;
  if (v !== null && v <= 3) {
    return { label: t.lowClosingLabel, route: '/emergency-calm?from=pulse', kind: 'breathing', copy: t.lowClosingCopy };
  }
  if (v !== null && v >= 8) {
    return { label: t.highClosingLabel, route: '/journal?compose=1&from=pulse', kind: 'journal', copy: t.highClosingCopy };
  }
  return defaultClosing(language);
}

async function callGateway(payload: unknown, key: string): Promise<NextStep | null> {
  try {
    const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Lovable-API-Key': key,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.error('gateway error', res.status, await res.text().catch(() => ''));
      return null;
    }
    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content;
    if (!raw) return null;
    const parsed = JSON.parse(String(raw).replace(/^```json\s*|\s*```$/g, ''));
    return parsed as NextStep;
  } catch (e) {
    console.error('gateway parse failed', e);
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  let language: string | undefined;
  try {
    const authHeader = req.headers.get('Authorization') || '';
    const jwt = authHeader.replace(/^Bearer\s+/i, '');
    if (!jwt) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const url = Deno.env.get('SUPABASE_URL')!;
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const authClient = createClient(url, anon);
    const { data: claimsData } = await authClient.auth.getClaims(jwt);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (!userId) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const pnsIp = ipPrefixFromRequest(req);
    const pnsRlUser = await checkRateLimit(`pulse-next-step:user:${userId}`, 20, 60);
    const pnsRlIp = await checkRateLimit(`pulse-next-step:ip:${pnsIp}`, 60, 60);
    if (!pnsRlUser.allowed || !pnsRlIp.allowed) {
      return new Response(JSON.stringify({ error: 'Too many requests.' }), { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const body = await req.json().catch(() => ({}));
    const last: LastResponse = body?.lastResponse ?? {};
    const step: number = Number(body?.step ?? 0);
    language = typeof body?.language === 'string' ? body.language : undefined;

    // Gather short context for personalization
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const [{ data: recent }, { data: checkins }] = await Promise.all([
      admin.from('pulse_responses').select('question_key, answer_value, answer_label, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(15),
      admin.from('check_ins').select('mood, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(3),
    ]);

    const lovableKey = Deno.env.get('LOVABLE_API_KEY');
    let next: NextStep | null = null;

    // Response shape is always {followUp, closingAction} with no
    // "declined"/"source" marker the caller checks - declining consent just
    // skips the AI branch so the deterministic fallback below takes over,
    // same as "no key" already does.
    const pnsConsent = await getAiConsent(admin, userId);
    const pnsConsentAllowed = consentAllows(pnsConsent, 'personalization');

    if (lovableKey && pnsConsentAllowed && step < 2) {
      const system = `${THERA_CORE}

Right now you are running Thera Pulse, a warm micro check-in. You just received one answer from the user; decide the next step in this short conversation (max 2 follow-ups total).

Return STRICT JSON with this shape:
{
  "followUp": {
    "text": "short compassionate question (<= 90 chars)",
    "question_key": "snake_case_key",
    "kind": "chips" | "scale" | "buttons",
    "options": [{ "label": "short", "tags": ["one","two"] }],   // for chips/buttons
    "scale": { "min": 1, "max": 10, "low": "…", "high": "…" }   // for scale
  } | null,
  "closingAction": {
    "label": "CTA text",
    "route": "/support-chat?from=pulse" | "/emergency-calm?from=pulse" | "/journal?compose=1&from=pulse" | "/reflect/new?from=pulse" | "/check-in?from=pulse",
    "kind": "breathing" | "reflection" | "journal" | "thera" | "continue",
    "copy": "one supportive line under the CTA (<= 90 chars)"
  }
}

Rules:
- If step is already >= 1, set followUp to null and return only a closingAction.
- Reference the user's pattern only when relevant.
- Never diagnose; use plain, warm, non-clinical language.
- Chips: 3-5 short options.
- Scale: 1-10 with clear low/high anchors.${buildLanguageInstruction(language, "All user-facing text (\"text\", \"label\", \"copy\", option \"label\", scale \"low\"/\"high\") must be in that language; keep \"question_key\", \"kind\", \"route\", \"tags\", and every other field exactly as specified, in English.")}`;

      const user = JSON.stringify({
        step,
        lastResponse: last,
        recentResponses: (recent ?? []).slice(0, 10),
        recentMoods: checkins ?? [],
      });

      next = await callGateway({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.6,
      }, lovableKey);
    }

    if (!next || (!next.followUp && !next.closingAction)) {
      const fu = step === 0 ? (fallbackFollowUps(language)[last.question_key] ?? null) : null;
      next = { followUp: fu, closingAction: pickClosingByAnswer(last, language) };
    }

    return new Response(JSON.stringify(next), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e) {
    console.error(e);
    return new Response(JSON.stringify({
      followUp: null,
      closingAction: defaultClosing(language),
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
