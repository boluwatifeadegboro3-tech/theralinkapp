import { stepAreaLabel } from '@/lib/lifeExperiences';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useFocusActionPlan } from '@/hooks/useFocusActionPlan';
import { advanceRightNowSequence } from '@/lib/rightNowSequence';
import { useSay } from '@/i18n/plain';

/** Real-life steps remain instructions, not fabricated in-app exercises or automatic completions. */
export default function FocusAction() {
  const say = useSay();
  const { id } = useParams();
  const { data, loading, complete } = useFocusActionPlan();
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const action = data.find((item) => item.id === id);

  return (
    <main className="tl-step-enter min-h-screen bg-background px-4 py-5 pb-28">
      <div className="mx-auto max-w-2xl">
        <SmartBackButton fallback="/focus/steps" label={t('focusStepsPage.back')} />
        {loading && !action ? <p className="mt-8 text-muted-foreground">{t('focusStepsPage.loading')}</p> : !action ? (
          <Button className="mt-8" onClick={() => navigate('/focus/steps')}>
            {t('focusStepsPage.title')} <ArrowRight />
          </Button>
        ) : (
          <section className="mt-8 space-y-5">
            {action.concern && <p className="eyebrow text-primary">{stepAreaLabel(t, action.concern)}</p>}
            <h1 className="font-display text-2xl text-foreground">{action.title}</h1>
            <p className="whitespace-pre-wrap text-base leading-7 text-foreground">{action.body}</p>
            {action.reason && <p className="text-sm leading-6 text-muted-foreground">{action.reason}</p>}
            {action.duration_min != null && <p className="text-sm text-muted-foreground">{say('{{duration_min}} min', { duration_min: action.duration_min })}</p>}
            <Button
              disabled={action.status === 'completed'}
              onClick={() => {
                complete(action.id);
                advanceRightNowSequence(action.id);
                navigate('/focus/steps');
              }}
            >
              <Check /> {t(action.status === 'completed' ? 'focusStepsPage.completed' : 'focusStepsPage.done')}
            </Button>
          </section>
        )}
      </div>
    </main>
  );
}