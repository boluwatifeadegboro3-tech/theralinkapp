import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { Shield, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';

const EFFECTIVE_DATE = 'March 22, 2026';
const LAST_UPDATED = 'March 22, 2026';

export default function PrivacyPolicy() {
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('privacyPolicy.pageTitle'),
    description: t('privacyPolicy.pageDescription'),
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-1" />
              {t('privacyPolicy.backToHome')}
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            {/* Header */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">{t('privacyPolicy.title')}</h1>
              </div>
              <p className="text-sm text-muted-foreground">{t('privacyPolicy.effectiveDate', { date: EFFECTIVE_DATE })}</p>
              <p className="text-sm text-muted-foreground">{t('privacyPolicy.lastUpdated', { date: LAST_UPDATED })}</p>
            </div>

            {/* Introduction */}
            <section className="space-y-3">
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.introWelcome')}
              </p>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="privacyPolicy.introNotMedical" components={{ 1: <strong /> }} />
              </p>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="privacyPolicy.introExplains" components={{ 1: <strong />, 3: <strong /> }} />
              </p>
            </section>

            {/* 1. Who We Are */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section1Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section1Intro')}</p>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>
                  <Trans t={t} i18nKey="privacyPolicy.section1Email" components={{ 1: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline" /> }} />
                </li>
                <li>{t('privacyPolicy.section1Location')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="privacyPolicy.section1Controller" components={{ 1: <strong /> }} />
              </p>
            </section>

            {/* 2. What Data We Collect */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section2Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section2Intro')}</p>

              <h3 className="text-lg font-medium text-foreground mt-4">{t('privacyPolicy.section2AccountTitle')}</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section2AccountName')}</li>
                <li>{t('privacyPolicy.section2AccountEmail')}</li>
                <li>{t('privacyPolicy.section2AccountPassword')}</li>
              </ul>

              <h3 className="text-lg font-medium text-foreground mt-4">{t('privacyPolicy.section2ContentTitle')}</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section2ContentReflections')}</li>
                <li>{t('privacyPolicy.section2ContentRatings')}</li>
                <li>{t('privacyPolicy.section2ContentJournals')}</li>
                <li>{t('privacyPolicy.section2ContentCheckIns')}</li>
              </ul>

              <h3 className="text-lg font-medium text-foreground mt-4">{t('privacyPolicy.section2UsageTitle')}</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section2UsageTimestamps')}</li>
                <li>{t('privacyPolicy.section2UsageFeature')}</li>
                <li>{t('privacyPolicy.section2UsageDevice')}</li>
                <li>{t('privacyPolicy.section2UsageIp')}</li>
              </ul>

              <h3 className="text-lg font-medium text-foreground mt-4">{t('privacyPolicy.section2CommunicationTitle')}</h3>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section2CommunicationSupport')}</li>
              </ul>
            </section>

            {/* 3. How We Use Your Data */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section3Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section3Intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section3Provide')}</li>
                <li>{t('privacyPolicy.section3Enable')}</li>
                <li>{t('privacyPolicy.section3Improve')}</li>
                <li>{t('privacyPolicy.section3Monitor')}</li>
                <li>{t('privacyPolicy.section3Respond')}</li>
                <li>{t('privacyPolicy.section3Prevent')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed font-semibold">
                {t('privacyPolicy.section3NoSell')}
              </p>
            </section>

            {/* 4. Legal Basis for Processing */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section4Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section4Intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><Trans t={t} i18nKey="privacyPolicy.section4Consent" components={{ 1: <strong /> }} /></li>
                <li><Trans t={t} i18nKey="privacyPolicy.section4LegitimateInterest" components={{ 1: <strong /> }} /></li>
                <li><Trans t={t} i18nKey="privacyPolicy.section4LegalObligation" components={{ 1: <strong /> }} /></li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section4Withdraw')}
              </p>
            </section>

            {/* 5. Data Storage & Security */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section5Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section5Intro')}
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section5Encrypted')}</li>
                <li>{t('privacyPolicy.section5Stored')}</li>
                <li>{t('privacyPolicy.section5Restricted')}</li>
                <li>{t('privacyPolicy.section5Safeguards')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section5NoSystem')}
              </p>
            </section>

            {/* 6. Data Retention */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section6Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section6Intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section6Active')}</li>
                <li>{t('privacyPolicy.section6Deletion')}</li>
                <li>{t('privacyPolicy.section6Legal')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section6Inactive')}
              </p>
            </section>

            {/* 7. Your Rights */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section7Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section7Intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section7Access')}</li>
                <li>{t('privacyPolicy.section7Correct')}</li>
                <li>{t('privacyPolicy.section7Deletion')}</li>
                <li>{t('privacyPolicy.section7Restrict')}</li>
                <li>{t('privacyPolicy.section7Portability')}</li>
                <li>{t('privacyPolicy.section7Object')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section7ExerciseContact')}{' '}
                <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline">
                  info@theralinkapp.me
                </a>
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section7RespondWithin')}
              </p>
            </section>

            {/* 8. Data Sharing */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section8Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <strong>{t('privacyPolicy.section8NoSellRent')}</strong>
              </p>
              <p className="text-muted-foreground leading-relaxed">{t('privacyPolicy.section8Intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('privacyPolicy.section8Hosting')}</li>
                <li>{t('privacyPolicy.section8Analytics')}</li>
                <li>{t('privacyPolicy.section8Ai')}</li>
                <li>{t('privacyPolicy.section8Legal')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section8ThirdParties')}
              </p>
            </section>

            {/* 9. International Transfers */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section9Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section9Body')}
              </p>
            </section>

            {/* 10. Children's Privacy */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section10Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section10Body')}
              </p>
            </section>

            {/* 11. Medical Disclaimer */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section11Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="privacyPolicy.section11NotMedical" components={{ 1: <strong /> }} />
              </p>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section11Crisis')}
              </p>
            </section>

            {/* 12. Changes to This Policy */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section12Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section12Body')}
              </p>
            </section>

            {/* 13. Contact */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('privacyPolicy.section13Title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('privacyPolicy.section13Intro')}
              </p>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>
                  <Trans t={t} i18nKey="privacyPolicy.section13Email" components={{ 1: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline" /> }} />
                </li>
                <li>{t('privacyPolicy.section13Location')}</li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
