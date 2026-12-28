import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { History, Bookmark, Brain, CalendarDays, ChevronRight } from 'lucide-react';

/**
 * Progress is the one place for looking back. Everything that shows the past
 * (what you wrote, practices you saved, what Thera remembers, the month in
 * review) is reached from here instead of being scattered across the menu.
 */
export function LookBackLinks({ onMonthInReview }: { onMonthInReview?: () => void }) {
  const { t } = useTranslation('dashboard');
  const linkClass = 'flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const items = [
    { to: '/history', icon: History, title: t('lookBack.history', 'Everything you wrote and did'), hint: t('lookBack.historyHint', 'Check-ins, writing, Moments and practices') },
    { to: '/history?tab=saved', icon: Bookmark, title: t('lookBack.saved', 'Saved practices'), hint: t('lookBack.savedHint', 'Exercises you finished and kept') },
    { to: '/memory', icon: Brain, title: t('lookBack.memory', 'What Thera remembers'), hint: t('lookBack.memoryHint', 'See, change or delete it') },
  ];
  return (
    <section aria-labelledby="look-back-heading" className="rounded-2xl border border-border/70 bg-card p-3 sm:p-4">
      <h2 id="look-back-heading" className="px-3 pt-2 font-display text-xl">{t('lookBack.title', 'Look back')}</h2>
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
        {items.map(({ to, icon: Icon, title, hint }) => (
          <li key={to}>
            <Link to={to} className={linkClass}>
              <Icon className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-foreground">{title}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
        {onMonthInReview && <li>
          <button type="button" onClick={onMonthInReview} className={`${linkClass} w-full`}>
            <CalendarDays className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
            <span className="min-w-0 flex-1"><span className="block text-sm font-medium text-foreground">{t('lookBack.month', 'Your month in review')}</span><span className="block text-xs text-muted-foreground">{t('lookBack.monthHint', 'A calm look at the last month')}</span></span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </button>
        </li>}
      </ul>
    </section>
  );
}
