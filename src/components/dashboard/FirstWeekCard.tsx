import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useStabilitySprint, sprintDays } from '@/hooks/useStabilitySprint';
import { momentImageForPath } from '@/lib/momentImages';

/** New accounts see this card for their first two weeks, until the sprint is done or closed. */
const NEW_ACCOUNT_DAYS = 14;
const dismissKey = (userId: string) => `tl_first_week_dismissed_${userId}`;

function readDismissed(userId: string): boolean {
  try { return localStorage.getItem(dismissKey(userId)) === '1'; } catch { return false; }
}

/** Small Home card that invites new users into the 7-day "Your first week" course. */
export function FirstWeekCard() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const { sprintStarted, sprintCompleted, currentDay, completedDayNumbers, isLoading, canUnlockNextDay } = useStabilitySprint();
  const [dismissed, setDismissed] = useState(() => (user ? readDismissed(user.id) : false));

  if (!user || isLoading || sprintCompleted || dismissed) return null;
  const createdAt = user.created_at ? new Date(user.created_at).getTime() : 0;
  // eslint-disable-next-line react-hooks/purity -- account age is checked against the current time on each render
  if (!createdAt || Date.now() - createdAt > NEW_ACCOUNT_DAYS * 86_400_000) return null;

  const done = completedDayNumbers.size;
  const day = Math.min(currentDay, 7);
  // Name today's step so the card gives a reason to open it, or says plainly that the next one opens tomorrow.
  const stepTitle = sprintDays(t)[day - 1]?.title;
  const waiting = sprintStarted && done > 0 && canUnlockNextDay === false;
  const label = !sprintStarted
    ? t('stabilitySprint.home.startGuided', '7 short days, built around what you chose')
    : waiting
      ? t('stabilitySprint.home.opensTomorrow', { day, defaultValue: 'Day {{day}} of 7 opens tomorrow' })
      : `${t('stabilitySprint.home.progress', { day, defaultValue: 'Day {{day}} of 7' })}${stepTitle ? ` · ${stepTitle}` : ''}`;
  const img = momentImageForPath('/moments/starting-again');

  const close = () => {
    try { localStorage.setItem(dismissKey(user.id), '1'); } catch { /* the card simply returns next visit */ }
    setDismissed(true);
  };

  return (
    <div className="relative">
      <Link
        to="/sprint"
        className="tap group flex items-center gap-4 overflow-hidden rounded-2xl border border-card-border bg-card p-4 pr-12 shadow-soft hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {img && <img src={img} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />}
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[17px] leading-tight text-foreground">{t('stabilitySprint.home.title', 'Your first week')}</span>
          <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">{label}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-forest">
          {sprintStarted ? t('stabilitySprint.home.continue', 'Continue') : t('stabilitySprint.home.begin', 'Start')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </Link>
      <button
        type="button"
        onClick={close}
        aria-label={t('stabilitySprint.home.hide', 'Hide your first week')}
        className="absolute right-0.5 top-0.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
