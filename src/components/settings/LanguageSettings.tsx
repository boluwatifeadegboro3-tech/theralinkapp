import { Globe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LanguageSelector } from '@/components/LanguageSelector';
import { useTranslation } from 'react-i18next';

export function LanguageSettings() {
  const { t } = useTranslation('settings');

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
          <p className="text-sm text-muted-foreground">{t('language.current')}</p>
          <LanguageSelector variant="full" />
        </div>
      </CardContent>
    </Card>
  );
}
