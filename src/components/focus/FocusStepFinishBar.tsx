import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { finishFocusStep } from '@/lib/focusActionPlan';

/**
 * Pages that already finish a Today's Focus step themselves: every Moment
 * (through its reflection), Cold reset, Name it, and the real-life step page.
 */
const SELF_FINISHING = [/^\/moments\//, /^\/tools\/cold-reset/, /^\/tools\/name-it/, /^\/focus\/action\//, /^\/dashboard/];

/**
 * Any other exercise opened from Today's Focus (a Toolkit exercise, breathing,
 * TIPP, writing, a guide) shows this bar, so finishing it counts the step as
 * done and moves straight on to the next one, or home after the last.
 */
export function FocusStepFinishBar() {
  const { t } = useTranslation('dashboard');
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const params = new URLSearchParams(location.search);
  const stepId = params.get('from') === 'right_now' ? params.get('step') : null;
  if (!stepId || !user || SELF_FINISHING.some((re) => re.test(location.pathname))) return null;

  const finish = async () => {
    setBusy(true);
    const next = await finishFocusStep(stepId, user.id);
    setBusy(false);
    navigate(next ?? '/dashboard');
  };

  return (
    <div
      role="region"
      aria-label={t('focusFinishBar.aria', { defaultValue: "Today's focus step" })}
      className="fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-xl items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur md:bottom-6"
    >
      <p className="min-w-0 flex-1 text-sm leading-snug text-foreground">
        {t('focusFinishBar.body', { defaultValue: "Part of today's focus. Tap when you've done it." })}
      </p>
      <button
        type="button"
        onClick={() => navigate('/dashboard')}
        className="hidden shrink-0 rounded-full px-3 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
      >
        {t('focusFinishBar.later', { defaultValue: 'Later' })}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={finish}
        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        <Check className="h-4 w-4" aria-hidden="true" />
        {t('focusFinishBar.done', { defaultValue: 'Done' })}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
