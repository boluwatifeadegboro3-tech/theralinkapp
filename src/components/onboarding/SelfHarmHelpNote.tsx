import { Link } from 'react-router-dom';
import { LifeBuoy } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Gentle, always-visible route to human help once someone names self-harm. */
export function SelfHarmHelpNote() {
  const { t } = useTranslation('common');
  return (
    <div role="note" className="flex items-start gap-3 rounded-2xl border border-border bg-card px-4 py-3">
      <LifeBuoy className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
      <p className="text-[13px] leading-snug text-foreground">
        {t('selfHarmHelpNote.body', 'Thank you for telling us. You deserve support with this.')}{' '}
        <Link to="/get-help" className="font-semibold text-forest underline underline-offset-2">
          {t('selfHarmHelpNote.link', 'Get help now')}
        </Link>
      </p>
    </div>
  );
}
