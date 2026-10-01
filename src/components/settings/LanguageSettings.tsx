import { LanguageSelector } from '@/components/LanguageSelector';
import { useTranslation } from 'react-i18next';

// Rendered inside a CollapsibleSection whose header already shows the
// "Language" title - no need for a second title/card here, and the
// selector button below already displays the current language, so no
// separate "current language" label either (that was a duplicate display).
export function LanguageSettings() {
  const { t } = useTranslation('settings');

  return (
    <div className="flex items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">{t('language.description')}</p>
      <LanguageSelector variant="full" />
    </div>
  );
}
