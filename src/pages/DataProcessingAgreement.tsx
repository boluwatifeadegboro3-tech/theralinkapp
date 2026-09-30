import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Shield, Download } from 'lucide-react';
import { BackToHomeLink } from '@/components/layout/BackToHomeLink';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

const EFFECTIVE_DATE = 'April 12, 2026';

async function generatePDF(t: TFunction) {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const usableW = pageW - margin * 2;
  let y = margin;
  const lineH = 6;

  const checkPage = (needed = 10) => {
    if (y + needed > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const write = (text: string, size = 10, bold = false) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, usableW) as string[];
    lines.forEach((line) => { checkPage(lineH); doc.text(line, margin, y); y += lineH; });
  };

  const heading = (title: string) => {
    checkPage(14); y += 4;
    doc.setFillColor(240, 240, 248);
    doc.rect(margin - 3, y - 5, usableW + 6, 9, 'F');
    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 120); doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0); y += 7;
  };

  // Header
  doc.setFillColor(100, 80, 200);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setFontSize(18); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
  doc.text(t('dataProcessingAgreement.pdf.brandName'), margin, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text(t('dataProcessingAgreement.pdf.docSubtitle'), margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;

  write(t('dataProcessingAgreement.pdf.effectiveDateLine', { date: EFFECTIVE_DATE }), 9);
  y += 6;

  heading(t('dataProcessingAgreement.pdf.section1Title'));
  write(t('dataProcessingAgreement.pdf.section1Intro'), 9);
  write(t('dataProcessingAgreement.pdf.section1Bullet1'), 9);
  write(t('dataProcessingAgreement.pdf.section1Bullet2'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section2Title'));
  write(t('dataProcessingAgreement.pdf.section2Body'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section3Title'));
  write(t('dataProcessingAgreement.pdf.section3Body1'), 9);
  write(t('dataProcessingAgreement.pdf.section3Body2'), 9);
  write(t('dataProcessingAgreement.pdf.section3Body3'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section4Title'));
  write(t('dataProcessingAgreement.pdf.section4Intro'), 9);
  write(t('dataProcessingAgreement.pdf.section4A'), 9);
  write(t('dataProcessingAgreement.pdf.section4B'), 9);
  write(t('dataProcessingAgreement.pdf.section4C'), 9);
  write(t('dataProcessingAgreement.pdf.section4CBullet1'), 9);
  write(t('dataProcessingAgreement.pdf.section4CBullet2'), 9);
  write(t('dataProcessingAgreement.pdf.section4CBullet3'), 9);
  write(t('dataProcessingAgreement.pdf.section4D'), 9);
  write(t('dataProcessingAgreement.pdf.section4E'), 9);
  write(t('dataProcessingAgreement.pdf.section4F'), 9);
  write(t('dataProcessingAgreement.pdf.section4G'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section5Title'));
  write(t('dataProcessingAgreement.pdf.section5Intro'), 9);
  write(t('dataProcessingAgreement.pdf.section5Bullet1'), 9);
  write(t('dataProcessingAgreement.pdf.section5Bullet2'), 9);
  write(t('dataProcessingAgreement.pdf.section5Bullet3'), 9);
  write(t('dataProcessingAgreement.pdf.section5Notice'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section6Title'));
  write(t('dataProcessingAgreement.pdf.section6Intro'), 9);
  write(t('dataProcessingAgreement.pdf.section6Bullet1'), 9);
  write(t('dataProcessingAgreement.pdf.section6Bullet2'), 9);
  write(t('dataProcessingAgreement.pdf.section6Bullet3'), 9);
  write(t('dataProcessingAgreement.pdf.section6Bullet4'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section7Title'));
  write(t('dataProcessingAgreement.pdf.section7Body'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section8Title'));
  write(t('dataProcessingAgreement.pdf.section8Body'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section9Title'));
  write(t('dataProcessingAgreement.pdf.section9Body'), 9);
  y += 4;

  heading(t('dataProcessingAgreement.pdf.section10Title'));
  write(t('dataProcessingAgreement.pdf.section10Line1'), 9);
  write(t('dataProcessingAgreement.pdf.section10Line2'), 9);

  // Footer on all pages
  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(t('dataProcessingAgreement.pdf.footerLine', { page: i, total: totalPages }), pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }

  doc.save('Theralink_Data_Processing_Agreement.pdf');
}

export default function DataProcessingAgreement() {
  const { t } = useTranslation('legal');
  usePageMeta(PAGE_META.dpa);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <BackToHomeLink />
          <Button variant="outline" size="sm" onClick={() => generatePDF(t)}>
            <Download className="h-4 w-4 mr-1" />{t('dataProcessingAgreement.downloadPdf')}
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">{t('dataProcessingAgreement.title')}</h1>
              </div>
              <p className="text-sm text-muted-foreground">{t('dataProcessingAgreement.effectiveDate', { date: EFFECTIVE_DATE })}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section1.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('dataProcessingAgreement.section1.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li><Trans t={t} i18nKey="dataProcessingAgreement.section1.bullet1" components={{ 1: <strong /> }} /></li>
                <li><Trans t={t} i18nKey="dataProcessingAgreement.section1.bullet2" components={{ 1: <strong /> }} /></li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section2.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="dataProcessingAgreement.section2.body" components={{ 1: <strong />, 3: <strong /> }} />
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section3.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('dataProcessingAgreement.section3.body1')}</p>
              <p className="text-muted-foreground leading-relaxed"><Trans t={t} i18nKey="dataProcessingAgreement.section3.body2" components={{ 1: <strong /> }} /></p>
              <p className="text-muted-foreground leading-relaxed"><Trans t={t} i18nKey="dataProcessingAgreement.section3.body3" components={{ 1: <strong /> }} /></p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section4.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('dataProcessingAgreement.section4.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('dataProcessingAgreement.section4.bullet1')}</li>
                <li>{t('dataProcessingAgreement.section4.bullet2')}</li>
                <li>{t('dataProcessingAgreement.section4.bullet3Intro')}
                  <ul className="list-disc pl-6 mt-1 space-y-1">
                    <li>{t('dataProcessingAgreement.section4.bullet3Sub1')}</li>
                    <li>{t('dataProcessingAgreement.section4.bullet3Sub2')}</li>
                    <li>{t('dataProcessingAgreement.section4.bullet3Sub3')}</li>
                  </ul>
                </li>
                <li>{t('dataProcessingAgreement.section4.bullet4')}</li>
                <li>{t('dataProcessingAgreement.section4.bullet5')}</li>
                <li>{t('dataProcessingAgreement.section4.bullet6')}</li>
                <li>{t('dataProcessingAgreement.section4.bullet7')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section5.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('dataProcessingAgreement.section5.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('dataProcessingAgreement.section5.bullet1')}</li>
                <li>{t('dataProcessingAgreement.section5.bullet2')}</li>
                <li>{t('dataProcessingAgreement.section5.bullet3')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="dataProcessingAgreement.section5.notice" components={{ 1: <strong /> }} />
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section6.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="dataProcessingAgreement.section6.intro" components={{ 1: <strong /> }} />
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('dataProcessingAgreement.section6.bullet1')}</li>
                <li>{t('dataProcessingAgreement.section6.bullet2')}</li>
                <li>{t('dataProcessingAgreement.section6.bullet3')}</li>
                <li>{t('dataProcessingAgreement.section6.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section7.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('dataProcessingAgreement.section7.body')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section8.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="dataProcessingAgreement.section8.body" components={{ 1: <strong /> }} />
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section9.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('dataProcessingAgreement.section9.body')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('dataProcessingAgreement.section10.title')}</h2>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>
                  <Trans t={t} i18nKey="dataProcessingAgreement.section10.email" components={{ 1: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline" /> }} />
                </li>
                <li>{t('dataProcessingAgreement.section10.location')}</li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
