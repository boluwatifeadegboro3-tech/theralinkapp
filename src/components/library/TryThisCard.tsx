import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

/** One thing to try, on a photo: inside a read, and larger at the end of it. */
export function TryThisCard({ to, label, image, large }: { to: string; label: string; image: string; large?: boolean }) {
  const { t } = useTranslation('tracks');
  return (
    <Link to={to} className={cn('on-photo relative block overflow-hidden rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2', large ? 'h-[196px]' : 'h-40')}>
      <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/60 to-foreground/10" aria-hidden="true" />
      <span className="absolute inset-x-5 bottom-4 text-background">
        <span className={cn('block', large ? 'text-[14px]' : 'text-[12px] font-semibold uppercase tracking-wide opacity-90')}>{t('libraryPage.tryThisNow', 'Try this now')}</span>
        <span className={cn('block font-display leading-tight', large ? 'text-[24px]' : 'text-[19px]')}>{label}</span>
        <span className={cn('inline-flex items-center gap-1 rounded-full bg-card font-semibold text-foreground', large ? 'mt-3 h-[42px] px-[18px] text-[15px]' : 'mt-2 px-4 py-1.5 text-[14px]')}>
          {t('libraryPage.start', 'Start')} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
