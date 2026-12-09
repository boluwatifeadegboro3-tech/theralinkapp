import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';
import { savedWorkImage } from '@/lib/savedWorkImage';
import { formatDistanceToNow } from '@/lib/dateFormat';

/** Home: one photo card for the latest unfinished piece of work. Hidden when nothing is unfinished. */
export function SavedWorkCard() {
  const { t } = useTranslation('dashboard');
  const { items, loading } = useSavedWork(5);
  const navigate = useNavigate();
  if (loading || items.length === 0) return null;
  const lead = items[0];
  const img = savedWorkImage(lead);
  const more = items.length - 1;

  return (
    <section aria-labelledby="pick-up-heading">
      <div className="mb-2 flex items-center justify-between">
        <h2 id="pick-up-heading" className="font-display text-xl text-foreground">{t('savedWorkCard.pickUp', 'Pick up where you left off')}</h2>
        {more > 0 && (
          <button type="button" onClick={() => navigate('/saved')} className="text-[13px] font-medium text-forest underline-offset-4 hover:underline">
            {t('savedWorkCard.more', { count: more, defaultValue: '+{{count}} more' })}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => navigate(lead.route)}
        className="group relative flex h-32 w-full overflow-hidden rounded-3xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
      >
        {img && <img src={img} alt="" width={800} height={400} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />}
        <span className="absolute inset-0 bg-gradient-to-r from-foreground/80 via-foreground/45 to-transparent" aria-hidden="true" />
        <span className="relative flex w-full items-end justify-between gap-3 p-4">
          <span className="min-w-0">
            <span className="block truncate font-display text-lg leading-tight text-background">{lead.label}</span>
            <span className="mt-0.5 block text-[13px] text-background/85">{t('savedWorkPage.started', { when: formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true }), defaultValue: 'Started {{when}}' })}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-3.5 py-2 text-[13px] font-semibold text-foreground">
            {t('savedWorkPage.continue', { defaultValue: 'Continue' })} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </span>
      </button>
    </section>
  );
}
