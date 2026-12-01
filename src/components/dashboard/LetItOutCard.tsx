import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, NotebookPen } from 'lucide-react';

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
        {t('dashboardPage.letItOut.body', 'Get it out of your head. Talk it through, or write it down just for you.')}
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link
          to="/thera"
          className="flex min-h-12 items-center gap-3 rounded-xl bg-primary px-4 text-[15px] font-semibold text-primary-foreground tactile hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t('dashboardPage.letItOut.talk', 'Talk it through')}
        </Link>
        <Link
          to="/journal/new"
          className="flex min-h-12 items-center gap-3 rounded-xl border border-card-border px-4 text-[15px] font-semibold text-foreground tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <NotebookPen className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t('dashboardPage.letItOut.write', 'Write it out')}
        </Link>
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
