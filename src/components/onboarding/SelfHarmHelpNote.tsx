import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

/** Gentle, always-visible route to human help once someone names self-harm or danger. */
export function SelfHarmHelpNote() {
  const { t } = useTranslation('common');
  return (
    <div role="note" className="rounded-[18px] border border-card-border bg-card p-4">
      <p className="text-base leading-relaxed text-foreground">
        {t('selfHarmHelpNote.body', 'Thank you for telling us. You deserve support with this.')}
      </p>
      <Link
        to="/get-help"
        className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full bg-forest px-5 py-2.5 text-center text-base font-semibold text-forest-foreground hover:bg-forest/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {t('selfHarmHelpNote.link', 'Get help now')}
      </Link>
    </div>
  );
}
