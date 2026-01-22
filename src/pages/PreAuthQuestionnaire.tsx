import { useNavigate } from 'react-router-dom';
import { PreSignupQuestionnaire } from '@/components/onboarding/PreSignupQuestionnaire';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

interface QuestionnaireResponses {
  intentReasons: string[];
  copingPatterns: string[];
  intensityLevel: string;
  supportGoals: string[];
  supportPreference: string;
  energyLevel: string;
  additionalContext: string;
}

const QUESTIONNAIRE_KEY = 'theralink_presignup_responses';

export default function PreAuthQuestionnaire() {
  usePageMeta(PAGE_META.questionnaire);
  const navigate = useNavigate();

  const handleQuestionnaireComplete = (responses: QuestionnaireResponses) => {
    localStorage.setItem(QUESTIONNAIRE_KEY, JSON.stringify(responses));
    navigate('/auth?mode=signup');
  };

  const handleGetHelp = () => {
    navigate('/get-help');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DisclaimerBanner />
      <PreSignupQuestionnaire
        onComplete={handleQuestionnaireComplete}
        onGetHelp={handleGetHelp}
      />
      <div className="pb-6 text-center">
        <button
          type="button"
          onClick={() => navigate('/auth')}
          className="text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          Already have an account? Log in
        </button>
      </div>
    </div>
  );
}
