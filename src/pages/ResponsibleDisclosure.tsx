import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { usePageMeta } from '@/hooks/usePageMeta';
import { LegalPage } from '@/components/legal/LegalPage';

const LAST_REVIEWED = 'September 1, 2026';

export default function ResponsibleDisclosure() {
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('responsibleDisclosure.pageTitle'),
    description: t('responsibleDisclosure.pageDescription'),
    noIndex: true,
  });

  return (
    <LegalPage back="/trust" title={t('responsibleDisclosure.title')} meta={[t('responsibleDisclosure.lastReviewed', { date: LAST_REVIEWED })].join(' · ')}>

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
    </LegalPage>
  );
}
