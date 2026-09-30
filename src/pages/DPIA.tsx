import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, FileCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useEffect } from 'react';

const LAST_REVIEWED = 'May 12, 2026';

function getDataInventoryRows(t: TFunction) {
  return [
    { category: t('dpia.section2.row1Category'), purpose: t('dpia.section2.row1Purpose'), retention: t('dpia.section2.row1Retention') },
    { category: t('dpia.section2.row2Category'), purpose: t('dpia.section2.row2Purpose'), retention: t('dpia.section2.row2Retention') },
    { category: t('dpia.section2.row3Category'), purpose: t('dpia.section2.row3Purpose'), retention: t('dpia.section2.row3Retention') },
    { category: t('dpia.section2.row4Category'), purpose: t('dpia.section2.row4Purpose'), retention: t('dpia.section2.row4Retention') },
    { category: t('dpia.section2.row5Category'), purpose: t('dpia.section2.row5Purpose'), retention: t('dpia.section2.row5Retention') },
    { category: t('dpia.section2.row6Category'), purpose: t('dpia.section2.row6Purpose'), retention: t('dpia.section2.row6Retention') },
    { category: t('dpia.section2.row7Category'), purpose: t('dpia.section2.row7Purpose'), retention: t('dpia.section2.row7Retention') },
  ];
}

function getRiskRegister(t: TFunction) {
  return [
    {
      risk: t('dpia.section4.risk1.risk'),
      likelihood: t('dpia.section4.risk1.likelihood'),
      impact: t('dpia.section4.risk1.impact'),
      mitigations: [
        t('dpia.section4.risk1.mitigation1'),
        t('dpia.section4.risk1.mitigation2'),
        t('dpia.section4.risk1.mitigation3'),
        t('dpia.section4.risk1.mitigation4'),
      ],
    },
    {
      risk: t('dpia.section4.risk2.risk'),
      likelihood: t('dpia.section4.risk2.likelihood'),
      impact: t('dpia.section4.risk2.impact'),
      mitigations: [
        t('dpia.section4.risk2.mitigation1'),
        t('dpia.section4.risk2.mitigation2'),
        t('dpia.section4.risk2.mitigation3'),
      ],
    },
    {
      risk: t('dpia.section4.risk3.risk'),
      likelihood: t('dpia.section4.risk3.likelihood'),
      impact: t('dpia.section4.risk3.impact'),
      mitigations: [
        t('dpia.section4.risk3.mitigation1'),
        t('dpia.section4.risk3.mitigation2'),
        t('dpia.section4.risk3.mitigation3'),
      ],
    },
    {
      risk: t('dpia.section4.risk4.risk'),
      likelihood: t('dpia.section4.risk4.likelihood'),
      impact: t('dpia.section4.risk4.impact'),
      mitigations: [
        t('dpia.section4.risk4.mitigation1'),
        t('dpia.section4.risk4.mitigation2'),
        t('dpia.section4.risk4.mitigation3'),
      ],
    },
    {
      risk: t('dpia.section4.risk5.risk'),
      likelihood: t('dpia.section4.risk5.likelihood'),
      impact: t('dpia.section4.risk5.impact'),
      mitigations: [
        t('dpia.section4.risk5.mitigation1'),
        t('dpia.section4.risk5.mitigation2'),
        t('dpia.section4.risk5.mitigation3'),
      ],
    },
  ];
}

export default function DPIA() {
  const { t } = useTranslation('legal');

  usePageMeta({
    title: t('dpia.pageTitle'),
    description: t('dpia.pageDescription'),
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const dataInventoryRows = getDataInventoryRows(t);
  const riskRegister = getRiskRegister(t);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/trust">
              <ArrowLeft className="h-4 w-4 mr-1" />
              {t('dpia.backToTrust')}
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <FileCheck className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">{t('dpia.title')}</h1>
              </div>
              <p className="text-sm text-muted-foreground">{t('dpia.lastReviewed', { date: LAST_REVIEWED })}</p>
              <p className="text-muted-foreground leading-relaxed">
                {t('dpia.intro')}
              </p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section1.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('dpia.section1.body')}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section2.title')}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-card-border">
                      <th className="text-left py-2 pr-3 font-medium text-foreground">{t('dpia.section2.headerCategory')}</th>
                      <th className="text-left py-2 pr-3 font-medium text-foreground">{t('dpia.section2.headerPurpose')}</th>
                      <th className="text-left py-2 font-medium text-foreground">{t('dpia.section2.headerRetention')}</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {dataInventoryRows.map((row, i) => (
                      <tr key={row.category} className={i < dataInventoryRows.length - 1 ? 'border-b border-card-border/50' : undefined}>
                        <td className="py-2 pr-3">{row.category}</td>
                        <td className="py-2 pr-3">{row.purpose}</td>
                        <td className="py-2">{row.retention}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section3.title')}</h2>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><Trans t={t} i18nKey="dpia.section3.bullet1" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="dpia.section3.bullet2" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="dpia.section3.bullet3" components={{ 1: <strong className="text-foreground" /> }} /></li>
                <li><Trans t={t} i18nKey="dpia.section3.bullet4" components={{ 1: <strong className="text-foreground" /> }} /></li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section4.title')}</h2>
              <div className="space-y-4">
                {riskRegister.map((r) => (
                  <div key={r.risk} className="rounded-md border border-card-border p-4">
                    <div className="font-medium text-foreground mb-1">{r.risk}</div>
                    <div className="text-xs text-muted-foreground mb-2">
                      {t('dpia.section4.likelihoodImpactLine', { likelihood: r.likelihood, impact: r.impact })}
                    </div>
                    <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
                      {r.mitigations.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section5.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="dpia.section5.body" components={{ 1: <strong className="text-foreground" /> }} />
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section6.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('dpia.section6.body')}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dpia.section7.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('dpia.section7.contactLabel')}{' '}
                <a className="text-primary hover:underline" href="mailto:info@theralinkapp.me">
                  info@theralinkapp.me
                </a>
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
