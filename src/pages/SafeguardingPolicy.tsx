import { useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Shield, Download } from 'lucide-react';
import { BackToHomeLink } from '@/components/layout/BackToHomeLink';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { CrisisSupport } from '@/components/shared/CrisisSupport';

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
    if (y + needed > doc.internal.pageSize.getHeight() - margin) { doc.addPage(); y = margin; }
  };
  const write = (text: string, size = 10, bold = false) => {
    doc.setFontSize(size); doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, usableW) as string[];
    lines.forEach((line) => { checkPage(lineH); doc.text(line, margin, y); y += lineH; });
  };
  const heading = (title: string) => {
    checkPage(14); y += 4;
    doc.setFillColor(240, 240, 248); doc.rect(margin - 3, y - 5, usableW + 6, 9, 'F');
    doc.setFontSize(11); doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 120); doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0); y += 7;
  };

  doc.setFillColor(100, 80, 200); doc.rect(0, 0, pageW, 28, 'F');
  doc.setFontSize(18); doc.setFont('helvetica', 'bold'); doc.setTextColor(255, 255, 255);
  doc.text(t('safeguardingPolicy.pdf.brandName'), margin, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text(t('safeguardingPolicy.pdf.docSubtitle'), margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;
  write(t('safeguardingPolicy.pdf.effectiveDateLine', { date: EFFECTIVE_DATE }), 9); y += 6;

  heading(t('safeguardingPolicy.pdf.section1Title'));
  write(t('safeguardingPolicy.pdf.section1Body'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section2Title'));
  write(t('safeguardingPolicy.pdf.section2Body'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section3Title'));
  write(t('safeguardingPolicy.pdf.section3Intro'), 9);
  write(t('safeguardingPolicy.pdf.section3Bullet1'), 9);
  write(t('safeguardingPolicy.pdf.section3Bullet2'), 9);
  write(t('safeguardingPolicy.pdf.section3Bullet3'), 9);
  write(t('safeguardingPolicy.pdf.section3WhenDetected'), 9);
  write(t('safeguardingPolicy.pdf.section3DetectedBullet1'), 9);
  write(t('safeguardingPolicy.pdf.section3DetectedBullet2'), 9);
  write(t('safeguardingPolicy.pdf.section3DetectedBullet3'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section4Title'));
  write(t('safeguardingPolicy.pdf.section4Intro'), 9);
  write(t('safeguardingPolicy.pdf.section4Bullet1'), 9);
  write(t('safeguardingPolicy.pdf.section4Bullet2'), 9);
  write(t('safeguardingPolicy.pdf.section4Bullet3'), 9);
  write(t('safeguardingPolicy.pdf.section4Bullet4'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section5Title'));
  write(t('safeguardingPolicy.pdf.section5Intro'), 9);
  write(t('safeguardingPolicy.pdf.section5Bullet1'), 9);
  write(t('safeguardingPolicy.pdf.section5Bullet2'), 9);
  write(t('safeguardingPolicy.pdf.section5Bullet3'), 9);
  write(t('safeguardingPolicy.pdf.section5Bullet4'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section6Title'));
  write(t('safeguardingPolicy.pdf.section6Intro'), 9);
  write(t('safeguardingPolicy.pdf.section6Bullet1'), 9);
  write(t('safeguardingPolicy.pdf.section6Bullet2'), 9);
  write(t('safeguardingPolicy.pdf.section6Bullet3'), 9);
  write(t('safeguardingPolicy.pdf.section6Bullet4'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section7Title'));
  write(t('safeguardingPolicy.pdf.section7Intro'), 9);
  write(t('safeguardingPolicy.pdf.section7Bullet1'), 9);
  write(t('safeguardingPolicy.pdf.section7Bullet2'), 9);
  write(t('safeguardingPolicy.pdf.section7Bullet3'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section8Title'));
  write(t('safeguardingPolicy.pdf.section8Body'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section9Title'));
  write(t('safeguardingPolicy.pdf.section9Intro'), 9);
  write(t('safeguardingPolicy.pdf.section9Bullet1'), 9);
  write(t('safeguardingPolicy.pdf.section9Bullet2'), 9);
  write(t('safeguardingPolicy.pdf.section9Bullet3'), 9);
  write(t('safeguardingPolicy.pdf.section9Bullet4'), 9);
  write(t('safeguardingPolicy.pdf.section9Bullet5'), 9);
  write(t('safeguardingPolicy.pdf.section9Bullet6'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section10Title'));
  write(t('safeguardingPolicy.pdf.section10Body'), 9);
  y += 4;

  heading(t('safeguardingPolicy.pdf.section11Title'));
  write(t('safeguardingPolicy.pdf.section11Line1'), 9);
  write(t('safeguardingPolicy.pdf.section11Line2'), 9);

  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(t('safeguardingPolicy.pdf.footerLine', { page: i, total: totalPages }), pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }
  doc.save('Theralink_Safeguarding_Policy.pdf');
}

export default function SafeguardingPolicy() {
  const { t } = useTranslation('legal');
  usePageMeta(PAGE_META.safeguarding);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <BackToHomeLink />
          <Button variant="outline" size="sm" onClick={() => generatePDF(t)}>
            <Download className="h-4 w-4 mr-1" />{t('safeguardingPolicy.downloadPdf')}
          </Button>
        </div>

        <Card>
          <CardContent className="p-6 md:p-10 space-y-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-6 w-6" />
                <h1 className="text-3xl font-bold text-foreground">{t('safeguardingPolicy.title')}</h1>
              </div>
              <p className="text-sm text-muted-foreground">{t('safeguardingPolicy.effectiveDate', { date: EFFECTIVE_DATE })}</p>
            </div>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section1.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="safeguardingPolicy.section1.body" components={{ 1: <strong /> }} />
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.crisisResources.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                {t('safeguardingPolicy.crisisResources.body')}
              </p>
              <CrisisSupport />
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section2.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section2.body')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section3.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section3.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section3.bullet1')}</li>
                <li>{t('safeguardingPolicy.section3.bullet2')}</li>
                <li>{t('safeguardingPolicy.section3.bullet3')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed mt-3">{t('safeguardingPolicy.section3.whenDetected')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section3.detectedBullet1')}</li>
                <li>{t('safeguardingPolicy.section3.detectedBullet2')}</li>
                <li>{t('safeguardingPolicy.section3.detectedBullet3')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section4.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="safeguardingPolicy.section4.intro" components={{ 1: <strong /> }} />
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section4.bullet1')}</li>
                <li>{t('safeguardingPolicy.section4.bullet2')}</li>
                <li>{t('safeguardingPolicy.section4.bullet3')}</li>
                <li>{t('safeguardingPolicy.section4.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section5.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section5.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section5.bullet1')}</li>
                <li>{t('safeguardingPolicy.section5.bullet2')}</li>
                <li>{t('safeguardingPolicy.section5.bullet3')}</li>
                <li>{t('safeguardingPolicy.section5.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section6.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="safeguardingPolicy.section6.intro" components={{ 1: <strong /> }} />
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section6.bullet1')}</li>
                <li>{t('safeguardingPolicy.section6.bullet2')}</li>
                <li>{t('safeguardingPolicy.section6.bullet3')}</li>
                <li>{t('safeguardingPolicy.section6.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section7.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section7.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section7.bullet1')}</li>
                <li>{t('safeguardingPolicy.section7.bullet2')}</li>
                <li>{t('safeguardingPolicy.section7.bullet3')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section8.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section8.body')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section9.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section9.body')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('safeguardingPolicy.section9.bullet1')}</li>
                <li>{t('safeguardingPolicy.section9.bullet2')}</li>
                <li>{t('safeguardingPolicy.section9.bullet3')}</li>
                <li>{t('safeguardingPolicy.section9.bullet4')}</li>
                <li>{t('safeguardingPolicy.section9.bullet5')}</li>
                <li>{t('safeguardingPolicy.section9.bullet6')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section9.outsideUk')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section10.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('safeguardingPolicy.section10.body')}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">{t('safeguardingPolicy.section11.title')}</h2>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>
                  <Trans t={t} i18nKey="safeguardingPolicy.section11.email" components={{ 1: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline" /> }} />
                </li>
                <li>{t('safeguardingPolicy.section11.location')}</li>
              </ul>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
