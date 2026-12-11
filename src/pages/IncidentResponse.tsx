import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { usePageMeta } from '@/hooks/usePageMeta';
import { LegalPage } from '@/components/legal/LegalPage';

const LAST_REVIEWED = 'May 12, 2026';

export default function IncidentResponse() {
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('incidentResponse.pageTitle'),
    description: t('incidentResponse.pageDescription'),
    noIndex: true,
  });

  return (
    <LegalPage back="/trust" title={t('incidentResponse.title')} meta={[t('incidentResponse.lastReviewed', { date: LAST_REVIEWED })].join(' · ')}>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section1.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('incidentResponse.section1.body')}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section2.title')}</h2>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li>{t('incidentResponse.section2.bullet1')}</li>
          <li>{t('incidentResponse.section2.bullet2')}</li>
          <li>{t('incidentResponse.section2.bullet3')}</li>
          <li>{t('incidentResponse.section2.bullet4')}</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section3.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('incidentResponse.section3.intro')}
        </p>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li>{t('incidentResponse.section3.bullet1')}</li>
          <li>{t('incidentResponse.section3.bullet2')}</li>
          <li>{t('incidentResponse.section3.bullet3')}</li>
          <li>
            <Trans
              t={t}
              i18nKey="incidentResponse.section3.bullet4"
              components={{
                1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" />,
                2: <Link to="/security/responsible-disclosure" className="text-primary hover:underline" />,
              }}
            />
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section4.title')}</h2>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li><Trans t={t} i18nKey="incidentResponse.section4.bullet1" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="incidentResponse.section4.bullet2" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="incidentResponse.section4.bullet3" components={{ 1: <strong className="text-foreground" /> }} /></li>
          <li><Trans t={t} i18nKey="incidentResponse.section4.bullet4" components={{ 1: <strong className="text-foreground" /> }} /></li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section5.title')}</h2>
        <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
          <li>{t('incidentResponse.section5.bullet1')}</li>
          <li>{t('incidentResponse.section5.bullet2')}</li>
          <li>{t('incidentResponse.section5.bullet3')}</li>
          <li>{t('incidentResponse.section5.bullet4')}</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section6.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('incidentResponse.section6.body')}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section7.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          {t('incidentResponse.section7.body')}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-foreground">{t('incidentResponse.section8.title')}</h2>
        <p className="text-muted-foreground leading-relaxed">
          <Trans
            t={t}
            i18nKey="incidentResponse.section8.body"
            components={{
              1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" />,
              2: <Link to="/security/responsible-disclosure" className="text-primary hover:underline" />,
            }}
          />
        </p>
      </section>
    </LegalPage>
  );
}
