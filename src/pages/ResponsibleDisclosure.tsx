import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';

const LAST_REVIEWED = 'September 1, 2026';

export default function ResponsibleDisclosure() {
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('responsibleDisclosure.pageTitle'),
    description: t('responsibleDisclosure.pageDescription'),
    noIndex: true,
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/trust">
              <ArrowLeft className="h-4 w-4 mr-1" />
              {t('responsibleDisclosure.backToTrust')}
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <ShieldCheck className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">{t('responsibleDisclosure.title')}</h1>
              </div>
              <p className="text-sm text-muted-foreground">{t('responsibleDisclosure.lastReviewed', { date: LAST_REVIEWED })}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('responsibleDisclosure.section1.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans
                  t={t}
                  i18nKey="responsibleDisclosure.section1.body"
                  components={{ 1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" /> }}
                />
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('responsibleDisclosure.section2.title')}</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('responsibleDisclosure.section2.bullet1')}</li>
                <li>{t('responsibleDisclosure.section2.bullet2')}</li>
                <li>{t('responsibleDisclosure.section2.bullet3')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('responsibleDisclosure.section3.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('responsibleDisclosure.section3.body')}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('responsibleDisclosure.section4.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans
                  t={t}
                  i18nKey="responsibleDisclosure.section4.body"
                  components={{
                    1: <span className="font-mono text-foreground" />,
                    2: <Link to="/security/incident-response" className="text-primary hover:underline" />,
                  }}
                />
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
