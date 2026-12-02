import { useTranslation } from 'react-i18next';
import { ArrowDown, X } from 'lucide-react';

/**
 * First arrival after sign-up: instead of confetti, say plainly what was made
 * from their answers (today's steps, built from "what's on your mind") and
 * point to the first one.
 */
export function WelcomeFirstStepCard({ nickname, onShowSteps, onDismiss }: { nickname?: string | null; onShowSteps: () => void; onDismiss: () => void }) {
  const { t } = useTranslation('dashboard');
  return (
    <section aria-labelledby="welcome-first-step-heading" className="relative rounded-2xl border border-forest/20 bg-sage-pale p-5">
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t('welcomeFirstStep.dismiss', 'Close')}
        className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <h2 id="welcome-first-step-heading" className="pr-10 font-display text-[22px] leading-tight text-foreground">
        {nickname
          ? t('welcomeFirstStep.titleNamed', 'Welcome, {{name}}. Here is where to start.', { name: nickname })
          : t('welcomeFirstStep.title', 'Welcome. Here is where to start.')}
      </h2>
      <p className="mt-1.5 text-[14px] text-muted-foreground">
        {t('welcomeFirstStep.body', "We made today's steps from what you told us. The first one takes a few minutes. If something is weighing on you right now, Talk it through is always here.")}
      </p>
      <button
        type="button"
        onClick={onShowSteps}
        className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ArrowDown className="h-4 w-4" aria-hidden="true" />
        {t('welcomeFirstStep.cta', 'Show my first step')}
      </button>
    </section>
  );
}
