import { Globe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useTranslation } from 'react-i18next';
import { getLanguageByCode, languages } from '@/lib/languages';

export function LanguageSettings() {
  const { t, i18n } = useTranslation('settings');
  const currentLanguage = getLanguageByCode(i18n.language) || languages[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          {t('language.title')}
        </CardTitle>
        <CardDescription>
          {t('language.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{t('language.current')}</p>
            <p className="font-medium flex items-center gap-2">
              <span>{currentLanguage.flag}</span>
              <span>{currentLanguage.nativeName}</span>
            </p>
          </div>
          <LanguageSelector variant="full" />
        </div>
      </CardContent>
    </Card>
  );
}
