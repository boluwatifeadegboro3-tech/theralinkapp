import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

/**
 * Shown when Thera cannot answer. People open this chat when they need
 * support, so it says so plainly and points to help that works without her.
 */
export function TheraUnavailable({ hasTherapist }: { hasTherapist: boolean }) {
  const { t } = useTranslation('support');
  const link = 'inline-flex min-h-11 items-center rounded-full border border-card-border px-4 text-sm font-semibold text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  return (
    <div role="status" className="mx-auto w-full max-w-3xl px-4 pt-3">
      <div className="rounded-2xl border border-card-border bg-card p-4">
        <p className="text-[15px] font-medium text-foreground">{t('theraDown.title', "Thera can't reply right now")}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">
          {t('theraDown.body', 'This is a problem on our side, not something you did. Your message is still in the box below. These work without Thera:')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link to="/moments" className={link}>{t('theraDown.moments', 'Moments')}</Link>
          <Link to="/journal/new" className={link}>{t('theraDown.write', 'Write it out')}</Link>
          {hasTherapist && <Link to="/my-therapist?chat=1" className={link}>{t('theraDown.therapist', 'Message my therapist')}</Link>}
          <Link to="/get-help" className={link}>{t('theraDown.help', 'Get help now')}</Link>
        </div>
      </div>
    </div>
  );
}
