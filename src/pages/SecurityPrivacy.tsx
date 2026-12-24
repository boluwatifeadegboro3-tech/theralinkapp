import { BackToTrust } from '@/components/legal/BackToTrust';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, Shield, Lock, Server, Eye, Database, AlertTriangle, FileCheck, Users, KeyRound } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';
import { useSay } from '@/i18n/plain';

const LAST_REVIEWED = 'May 12, 2026';
const ICO_NUMBER = import.meta.env.VITE_ICO_REGISTRATION_NUMBER as string | undefined;

function getSubprocessors(t: TFunction) {
  return [
    { name: t('securityPrivacy.subprocessors.row1Name'), purpose: t('securityPrivacy.subprocessors.row1Purpose'), region: t('securityPrivacy.subprocessors.row1Region') },
    { name: t('securityPrivacy.subprocessors.row2Name'), purpose: t('securityPrivacy.subprocessors.row2Purpose'), region: t('securityPrivacy.subprocessors.row2Region') },
    { name: t('securityPrivacy.subprocessors.row3Name'), purpose: t('securityPrivacy.subprocessors.row3Purpose'), region: t('securityPrivacy.subprocessors.row3Region') },
    { name: t('securityPrivacy.subprocessors.row4Name'), purpose: t('securityPrivacy.subprocessors.row4Purpose'), region: t('securityPrivacy.subprocessors.row4Region') },
    { name: t('securityPrivacy.subprocessors.row5Name'), purpose: t('securityPrivacy.subprocessors.row5Purpose'), region: t('securityPrivacy.subprocessors.row5Region') },
    { name: t('securityPrivacy.subprocessors.row6Name'), purpose: t('securityPrivacy.subprocessors.row6Purpose'), region: t('securityPrivacy.subprocessors.row6Region') },
    { name: t('securityPrivacy.subprocessors.row7Name'), purpose: t('securityPrivacy.subprocessors.row7Purpose'), region: t('securityPrivacy.subprocessors.row7Region') },
    { name: t('securityPrivacy.subprocessors.row8Name'), purpose: t('securityPrivacy.subprocessors.row8Purpose'), region: t('securityPrivacy.subprocessors.row8Region') },
  ];
}

const Section = ({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) => (
  <section className="space-y-3">
    <div className="flex items-center gap-2 text-foreground">
      <Icon className="h-5 w-5 text-primary" />
      <h2 className="text-xl font-semibold">{title}</h2>
    </div>
    <div className="text-muted-foreground leading-relaxed space-y-2 pl-7">{children}</div>
  </section>
);

export default function SecurityPrivacy() {
  const say = useSay();
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('securityPrivacy.pageTitle'),
    description: t('securityPrivacy.pageDescription'),
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const subprocessors = getSubprocessors(t);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <BackToTrust>{t('securityPrivacy.backToTrust')}</BackToTrust>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-10">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">{t('securityPrivacy.title')}</h1>
              </div>
              <p className="text-sm text-muted-foreground">{t('securityPrivacy.lastReviewed', { date: LAST_REVIEWED })}</p>
              <p className="text-muted-foreground leading-relaxed">
                {t('securityPrivacy.intro')}
              </p>
            </div>

            <Section icon={Database} title={t('securityPrivacy.section1.title')}>
              <p>
                {t('securityPrivacy.section1.body')}
              </p>
            </Section>

            <Section icon={Eye} title={t('securityPrivacy.section2.title')}>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>{t('securityPrivacy.section2.bullet1')}</li>
                <li>{t('securityPrivacy.section2.bullet2')}</li>
                <li>{t('securityPrivacy.section2.bullet3')}</li>
                <li>{t('securityPrivacy.section2.bullet4')}</li>
              </ul>
            </Section>

            <Section icon={Shield} title={t('securityPrivacy.section3.title')}>
              <p>
                {t('securityPrivacy.section3.body')}
              </p>
              <p>
                <Trans
                  t={t}
                  i18nKey="securityPrivacy.section3.readMore"
                  components={{ 1: <Link to="/ai-transparency" className="text-primary hover:underline" /> }}
                />
              </p>
            </Section>


            <Section icon={Lock} title={t('securityPrivacy.section4.title')}>
              <p>
                <Trans t={t} i18nKey="securityPrivacy.section4.transit" components={{ 1: <strong className="text-foreground" /> }} />
              </p>
              <p>
                <Trans t={t} i18nKey="securityPrivacy.section4.atRest" components={{ 1: <strong className="text-foreground" /> }} />
              </p>
              <p>
                <Trans t={t} i18nKey="securityPrivacy.section4.e2eeNote" components={{ 1: <strong className="text-foreground" /> }} />
              </p>
            </Section>

            <Section icon={KeyRound} title={t('securityPrivacy.section5.title')}>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>{t('securityPrivacy.section5.bullet1')}</li>
                <li>{t('securityPrivacy.section5.bullet2')}</li>
                <li>{t('securityPrivacy.section5.bullet3')}</li>
                <li>{t('securityPrivacy.section5.bullet4')}</li>
                <li>{t('securityPrivacy.section5.bullet5')}</li>
              </ul>
            </Section>

            <Section icon={Shield} title={t('securityPrivacy.section6.title')}>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet1" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet2" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet3" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet4" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet5" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="securityPrivacy.section6.bullet6" components={{ 1: <strong className="text-foreground" /> }} /></li>
              </ul>
            </Section>

            <Section icon={Server} title={t('securityPrivacy.section7.title')}>
              <p>
                {t('securityPrivacy.section7.body')}
              </p>
            </Section>

            <Section icon={Eye} title={t('securityPrivacy.section8.title')}>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>{t('securityPrivacy.section8.bullet1')}</li>
                <li>{t('securityPrivacy.section8.bullet2')}</li>
                <li>{t('securityPrivacy.section8.bullet3')}</li>
              </ul>
            </Section>

            <Section icon={Users} title={t('securityPrivacy.section9.title')}>
              <p>{t('securityPrivacy.section9.intro')}</p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>{t('securityPrivacy.section9.bullet1')}</li>
                <li>{t('securityPrivacy.section9.bullet2')}</li>
                <li>{t('securityPrivacy.section9.bullet3')}</li>
                <li>{t('securityPrivacy.section9.bullet4')}</li>
                <li>{t('securityPrivacy.section9.bullet5')}</li>
              </ul>
              <p>
                <Trans
                  t={t}
                  i18nKey="securityPrivacy.section9.contactLine"
                  components={{ 1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" /> }}
                />
              </p>
            </Section>

            <Section icon={Database} title={t('securityPrivacy.section10.title')}>
              <p>
                {t('securityPrivacy.section10.intro')}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-card-border">
                      <th className="text-left py-2 pr-3 font-medium text-foreground">{t('securityPrivacy.subprocessors.headerProvider')}</th>
                      <th className="text-left py-2 pr-3 font-medium text-foreground">{t('securityPrivacy.subprocessors.headerPurpose')}</th>
                      <th className="text-left py-2 font-medium text-foreground">{t('securityPrivacy.subprocessors.headerRegion')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subprocessors.map((s) => (
                      <tr key={s.name} className="border-b border-card-border/50 last:border-0">
                        <td className="py-2 pr-3 font-medium text-foreground">{s.name}</td>
                        <td className="py-2 pr-3">{s.purpose}</td>
                        <td className="py-2">{s.region}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            <Section icon={AlertTriangle} title={t('securityPrivacy.section11.title')}>
              <p>
                {t('securityPrivacy.section11.body')}
              </p>
              <p>
                <Trans
                  t={t}
                  i18nKey="securityPrivacy.section11.linksLine"
                  components={{
                    1: <Link to="/security/incident-response" className="text-primary hover:underline" />,
                    2: <Link to="/security/responsible-disclosure" className="text-primary hover:underline" />,
                  }}
                />
              </p>
            </Section>

            <Section icon={FileCheck} title={t('securityPrivacy.section12.title')}>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><Link to="/privacy-policy" className="text-primary hover:underline">{t('securityPrivacy.section12.linkPrivacyPolicy')}</Link></li>
                <li><Link to="/dpa" className="text-primary hover:underline">{t('securityPrivacy.section12.linkDpa')}</Link></li>
                <li><Link to="/dpia" className="text-primary hover:underline">{t('securityPrivacy.section12.linkDpia')}</Link></li>
                <li><Link to="/safeguarding" className="text-primary hover:underline">{t('securityPrivacy.section12.linkSafeguarding')}</Link></li>
                <li><Link to="/acceptable-use" className="text-primary hover:underline">{t('securityPrivacy.section12.linkAcceptableUse')}</Link></li>
                <li><Link to="/terms" className="text-primary hover:underline">{t('securityPrivacy.section12.linkTerms')}</Link></li>
              </ul>
              {ICO_NUMBER && (
                <p className="text-sm">
                  <Trans
                    t={t}
                    i18nKey="securityPrivacy.section12.icoLine"
                    values={{ number: ICO_NUMBER }}
                    components={{ 1: <strong className="text-foreground" /> }}
                  />
                </p>
              )}
              <p className="text-sm">
                {t('securityPrivacy.section12.contactLabel')}{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>
              </p>
            </Section>

            <Section icon={Shield} title={t('securityPrivacy.section13.title')}>
              <p>
                {t('securityPrivacy.section13.body')}
              </p>
            </Section>

            <Section icon={Users} title={t('securityPrivacy.section14.title')}>
              <p>
                <Trans
                  t={t}
                  i18nKey="securityPrivacy.section14.body"
                  components={{
                    1: <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me" />,
                    2: <Link to="/security-faq" className="text-primary hover:underline" />,
                  }}
                />
              </p>
            </Section>

          </CardContent>
        </Card>
      </div>
    </div>
  );
}
