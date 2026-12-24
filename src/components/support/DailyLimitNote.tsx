import { MessageCircleHeart } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Shown after the day's Thera replies are used up. They start again tomorrow. */
export function DailyLimitNote() {
  const { t } = useTranslation('support');
  return (
    <div role="status" className="mx-auto mb-3 w-full max-w-2xl rounded-2xl border border-card-border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><MessageCircleHeart className="h-4 w-4" aria-hidden="true" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">{t('dailyLimit.title', "You've reached today's Thera replies")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t('dailyLimit.body', 'They start again tomorrow. Your Toolkit, Moments and Library are still here for you now.')}</p>
        </div>
      </div>
    </div>
  );
}
