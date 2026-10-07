-- notify_goal_created()'s title/body were hardcoded English regardless of
-- the user's chosen app language. The language they picked is genuinely
-- available server-side (user_preferences.language, kept in sync by
-- useLanguageSync.ts on every language change and on login) — unlike
-- notify_achievement_unlock(), which predates that column and has no such
-- lookup available. Mirror the client's per-language label tables (e.g.
-- generate-focus-plan's TITLE_PHRASES/GOAL_AREA_LABELS) here in SQL so the
-- bell notification and its emailed copy both read in the user's language.
CREATE OR REPLACE FUNCTION public.notify_goal_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_language text;
  v_phrases jsonb := '{
    "en": {"title": "Your focus is set", "before": "You set out to: \"", "after": "\". Come back anytime to see your steps and track how it''s going."},
    "es": {"title": "Tu enfoque está establecido", "before": "Te propusiste: \"", "after": "\". Vuelve cuando quieras para ver tus pasos y seguir tu progreso."},
    "fr": {"title": "Votre priorité est définie", "before": "Vous vous êtes fixé : « ", "after": " ». Revenez à tout moment pour voir vos étapes et suivre votre progression."},
    "pt": {"title": "Seu foco está definido", "before": "Você se propôs a: \"", "after": "\". Volte quando quiser para ver seus passos e acompanhar seu progresso."},
    "de": {"title": "Dein Fokus ist gesetzt", "before": "Du hast dir vorgenommen: \"", "after": "\". Komm jederzeit zurück, um deine Schritte zu sehen und deinen Fortschritt zu verfolgen."},
    "zh": {"title": "你的焦点已设置", "before": "你为自己定下的目标是：\"", "after": "\"。随时回来查看你的步骤并追踪进展。"},
    "ar": {"title": "تم تحديد تركيزك", "before": "لقد حددت هدفك: \"", "after": "\". عد في أي وقت لرؤية خطواتك وتتبع تقدمك."},
    "hi": {"title": "आपका फोकस सेट हो गया है", "before": "आपने यह तय किया: \"", "after": "\"। कभी भी वापस आएं अपने कदम देखने और प्रगति ट्रैक करने के लिए।"},
    "ja": {"title": "フォーカスが設定されました", "before": "あなたが決めた目標は：「", "after": "」です。いつでも戻ってきて、ステップを確認し進捗を追うことができます。"},
    "ko": {"title": "포커스가 설정되었어요", "before": "다음을 목표로 정했어요: \"", "after": "\" 언제든 돌아와서 단계를 확인하고 진행 상황을 추적해보세요."},
    "tr": {"title": "Odağın ayarlandı", "before": "Şunu hedefledin: \"", "after": "\". İstediğin zaman geri gelip adımlarını görebilir ve ilerlemeni takip edebilirsin."},
    "it": {"title": "Il tuo obiettivo è impostato", "before": "Ti sei proposto: \"", "after": "\". Torna quando vuoi per vedere i tuoi passi e seguire i tuoi progressi."},
    "nl": {"title": "Jouw focus is ingesteld", "before": "Je hebt jezelf voorgenomen: \"", "after": "\". Kom op elk moment terug om je stappen te bekijken en je voortgang te volgen."},
    "id": {"title": "Fokus Anda sudah diatur", "before": "Anda menetapkan: \"", "after": "\". Kembali kapan saja untuk melihat langkah-langkah Anda dan melacak kemajuan Anda."},
    "vi": {"title": "Trọng tâm của bạn đã được đặt", "before": "Bạn đã đặt mục tiêu: \"", "after": "\". Hãy quay lại bất cứ lúc nào để xem các bước và theo dõi tiến trình của bạn."},
    "th": {"title": "ตั้งโฟกัสของคุณแล้ว", "before": "คุณตั้งเป้าไว้ว่า: \"", "after": "\" กลับมาดูขั้นตอนและติดตามความคืบหน้าของคุณได้ทุกเมื่อ"},
    "pl": {"title": "Twój fokus został ustawiony", "before": "Postanowiłeś/aś: \"", "after": "\". Wróć w każdej chwili, aby zobaczyć swoje kroki i śledzić postępy."},
    "uk": {"title": "Твій фокус встановлено", "before": "Ти поставив(ла) собі за мету: \"", "after": "\". Повертайся будь-коли, щоб побачити свої кроки та стежити за прогресом."},
    "ru": {"title": "Твой фокус установлен", "before": "Ты поставил(а) себе цель: \"", "after": "\". Возвращайся в любое время, чтобы увидеть свои шаги и отслеживать прогресс."}
  }'::jsonb;
  v_entry jsonb;
BEGIN
  SELECT language INTO v_language FROM user_preferences WHERE user_id = NEW.user_id;
  v_entry := v_phrases -> COALESCE(v_language, 'en');
  IF v_entry IS NULL THEN
    v_entry := v_phrases -> 'en';
  END IF;

  INSERT INTO notifications (user_id, kind, title, body, route)
  VALUES (
    NEW.user_id,
    'goal_created',
    v_entry ->> 'title',
    (v_entry ->> 'before') || NEW.statement || (v_entry ->> 'after'),
    '/focus/goal'
  );

  RETURN NEW;
END;
$$;
