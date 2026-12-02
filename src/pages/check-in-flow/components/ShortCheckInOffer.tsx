import { useTranslation } from 'react-i18next';

/**
 * Shown during a check-in once things sound heavy: more questions aren't
 * kind then, so it offers to stop. What they've said is kept; next come the
 * quick ratings and one small step for right now.
 */
export function ShortCheckInOffer({ onStop, onKeepGoing }: { onStop: () => void; onKeepGoing: () => void }) {
  const { t } = useTranslation('dashboard');
  return (
    <div role="status" className="mb-5 rounded-2xl border border-card-border bg-card p-4">
      <p className="text-[15px] font-medium text-foreground">
        {t('checkInFlow.shortOffer.title', 'This sounds like a lot right now.')}
      </p>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {t('checkInFlow.shortOffer.body', "You don't have to answer more. You can stop here, and you'll get one small step for right now.")}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onStop} className="min-h-11 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          {t('checkInFlow.shortOffer.stop', 'Stop here')}
        </button>
        <button type="button" onClick={onKeepGoing} className="min-h-11 rounded-full border border-card-border px-4 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('checkInFlow.shortOffer.keepGoing', 'Keep talking')}
        </button>
      </div>
    </div>
  );
}
