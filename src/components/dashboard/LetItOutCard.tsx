import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, NotebookPen } from 'lucide-react';
import { CalmNowButton } from '@/components/calm/CalmNowButton';

/**
 * For anyone carrying something: two plain ways to get it out of your head,
 * with no setup and no therapist needed. Talking goes to Thera; writing stays
 * private to the person.
 */
export function LetItOutCard() {
  const { t } = useTranslation('dashboard');
  return (
    <section
      aria-labelledby="let-it-out-heading"
      data-tour="let-it-out"
      className="rounded-2xl border border-card-border bg-card p-5"
    >
      <h2 id="let-it-out-heading" className="font-display text-[22px] leading-tight text-foreground">
        {t('dashboardPage.letItOut.title', 'Carrying something?')}
      </h2>
      <p className="mt-1 text-[14px] text-muted-foreground">
        {t('dashboardPage.letItOut.bodyShort', 'Let it out, or settle your body first.')}
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Link
          to="/thera"
          className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-forest px-2 text-center text-[13px] font-semibold text-forest-foreground tactile hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t('dashboardPage.letItOut.talk', 'Talk it through')}
        </Link>
        <Link
          to="/journal/new"
          className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl bg-sage-pale px-2 text-center text-[13px] font-semibold text-forest tactile hover:bg-sage-pale/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <NotebookPen className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t('dashboardPage.letItOut.write', 'Write it out')}
        </Link>
        <div data-tour="calm-now" className="flex">
          <CalmNowButton variant="tile" />
        </div>
      </div>
    </section>
  );
}

/** Shown only until today's check-in is done: one clear way into the daily loop. */
export function CheckInPromptCard() {
  const { t } = useTranslation('dashboard');
  return (
    <Link
      to="/check-in"
      data-tour="checkin-quick"
      className="flex min-h-16 items-center justify-between gap-4 rounded-2xl border border-card-border bg-card px-5 py-4 tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="min-w-0">
        <span className="block text-[16px] font-semibold text-foreground">
          {t('dashboardPage.checkInPrompt.title', 'How are you today?')}
        </span>
        <span className="mt-0.5 block text-[13px] text-muted-foreground">
          {t('dashboardPage.checkInPrompt.body', 'A two-minute check-in. You get one small step that fits your day.')}
        </span>
      </span>
      <span className="shrink-0 text-[14px] font-semibold text-primary">
        {t('dashboardPage.checkInPrompt.cta', 'Check in')}
      </span>
    </Link>
  );
}
