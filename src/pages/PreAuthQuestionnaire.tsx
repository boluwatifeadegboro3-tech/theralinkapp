import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PreSignupQuestionnaire } from '@/components/onboarding/PreSignupQuestionnaire';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

interface QuestionnaireResponses {
  intentReasons: string[];
  supportGoals: string[];
  supportPreference: string;
  additionalContext: string;
  customResponses: Record<string, string>;
}

const QUESTIONNAIRE_KEY = 'theralink_presignup_responses';

export default function PreAuthQuestionnaire() {
  usePageMeta({ ...PAGE_META.questionnaire, noIndex: true });
  const navigate = useNavigate();
  const { t } = useTranslation('common');

  const handleQuestionnaireComplete = (
    responses: QuestionnaireResponses,
    isTherapistIntent: boolean,
  ) => {
    localStorage.setItem(QUESTIONNAIRE_KEY, JSON.stringify(responses));

    if (isTherapistIntent) {
      // Send straight to the therapist application wizard so the flow is
      // one continuous experience (no intermediate "become a therapist" page).
      // Persist intent first, same as BecomeTherapist.tsx's CTA: an
      // unauthenticated visitor gets bounced to /auth and Auth.tsx reads this
      // back to land them on /therapist/onboarding after signup.
      try { localStorage.setItem('theralink_role_intent', 'therapist'); } catch {}
      navigate('/therapist/onboarding');
    } else {
      navigate('/auth?mode=signup');
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <PreSignupQuestionnaire
        onComplete={handleQuestionnaireComplete}
      />
      <div className="pb-6 text-center">
        <button
          type="button"
          onClick={() => navigate('/auth')}
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          {t('questionnaire.alreadyHaveAccount')}
        </button>
      </div>
    </main>
  );
}
