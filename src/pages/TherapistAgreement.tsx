import { Link } from 'react-router-dom';
import { pdfT } from '@/lib/pdfWords';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Download } from 'lucide-react';
import { LegalPage } from '@/components/legal/LegalPage';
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
  doc.text(t('therapistAgreement.pdf.brandName'), margin, 12);
  doc.setFontSize(10); doc.setFont('helvetica', 'normal');
  doc.text(t('therapistAgreement.pdf.docSubtitle'), margin, 20);
  doc.setTextColor(0, 0, 0); y = 36;
  write(t('therapistAgreement.pdf.effectiveDateLine', { date: EFFECTIVE_DATE }), 9); y += 6;

  heading(t('therapistAgreement.pdf.section1Title'));
  write(t('therapistAgreement.pdf.section1Body'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section2Title'));
  write(t('therapistAgreement.pdf.section2Intro'), 9);
  write(t('therapistAgreement.pdf.section2Bullet1'), 9);
  write(t('therapistAgreement.pdf.section2Bullet2'), 9);
  write(t('therapistAgreement.pdf.section2Bullet3'), 9);
  write(t('therapistAgreement.pdf.section2Bullet4'), 9);
  write(t('therapistAgreement.pdf.section2Bullet5'), 9);
  write(t('therapistAgreement.pdf.section2Closing'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section3Title'));
  write(t('therapistAgreement.pdf.section3Intro'), 9);
  write(t('therapistAgreement.pdf.section3Bullet1'), 9);
  write(t('therapistAgreement.pdf.section3Bullet2'), 9);
  write(t('therapistAgreement.pdf.section3Bullet3'), 9);
  write(t('therapistAgreement.pdf.section3Bullet4'), 9);
  write(t('therapistAgreement.pdf.section3Bullet5'), 9);
  write(t('therapistAgreement.pdf.section3Bullet6'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section4Title'));
  write(t('therapistAgreement.pdf.section4Intro'), 9);
  write(t('therapistAgreement.pdf.section4Bullet1'), 9);
  write(t('therapistAgreement.pdf.section4Bullet2'), 9);
  write(t('therapistAgreement.pdf.section4Bullet3'), 9);
  write(t('therapistAgreement.pdf.section4Bullet4'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section5Title'));
  write(t('therapistAgreement.pdf.section5Intro'), 9);
  write(t('therapistAgreement.pdf.section5Bullet1'), 9);
  write(t('therapistAgreement.pdf.section5Bullet2'), 9);
  write(t('therapistAgreement.pdf.section5Bullet3'), 9);
  write(t('therapistAgreement.pdf.section5Bullet4'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section6Title'));
  write(t('therapistAgreement.pdf.section6Intro'), 9);
  write(t('therapistAgreement.pdf.section6Bullet1'), 9);
  write(t('therapistAgreement.pdf.section6Bullet2'), 9);
  write(t('therapistAgreement.pdf.section6Bullet3'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section7Title'));
  write(t('therapistAgreement.pdf.section7Intro'), 9);
  write(t('therapistAgreement.pdf.section7Bullet1'), 9);
  write(t('therapistAgreement.pdf.section7Bullet2'), 9);
  write(t('therapistAgreement.pdf.section7Bullet3'), 9);
  write(t('therapistAgreement.pdf.section7Bullet4'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section8Title'));
  write(t('therapistAgreement.pdf.section8Body'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section9Title'));
  write(t('therapistAgreement.pdf.section9Intro'), 9);
  write(t('therapistAgreement.pdf.section9Bullet1'), 9);
  write(t('therapistAgreement.pdf.section9Bullet2'), 9);
  write(t('therapistAgreement.pdf.section9Bullet3'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section10Title'));
  write(t('therapistAgreement.pdf.section10Intro'), 9);
  write(t('therapistAgreement.pdf.section10Bullet1'), 9);
  write(t('therapistAgreement.pdf.section10Bullet2'), 9);
  write(t('therapistAgreement.pdf.section10Bullet3'), 9);
  write(t('therapistAgreement.pdf.section10Bullet4'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section11Title'));
  write(t('therapistAgreement.pdf.section11Body'), 9);
  y += 4;

  heading(t('therapistAgreement.pdf.section12Title'));
  write(t('therapistAgreement.pdf.section12Body'), 9);

  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.setTextColor(150, 150, 150);
    doc.text(t('therapistAgreement.pdf.footerLine', { page: i, total: totalPages }), pageW / 2, doc.internal.pageSize.getHeight() - 8, { align: 'center' });
  }
  doc.save('Theralink_Therapist_Agreement.pdf');
}

export default function TherapistAgreement() {
  const { t } = useTranslation('legal');
  usePageMeta(PAGE_META.therapistAgreement);

  return (
    <LegalPage
      action={(
        <button type="button" onClick={() => generatePDF(pdfT(t))} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[13px] font-semibold text-foreground hover:bg-muted/40">
          <Download className="h-3.5 w-3.5" aria-hidden="true" />{t('therapistAgreement.downloadPdf')}
        </button>
      )}
      title={t('therapistAgreement.title')} meta={t('therapistAgreement.effectiveDate', { date: EFFECTIVE_DATE })}>
            <section className="space-y-3">
              <h2>{t('therapistAgreement.section1.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section1.body')}</p>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section2.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section2.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section2.bullet1')}</li>
                <li>{t('therapistAgreement.section2.bullet2')}</li>
                <li>{t('therapistAgreement.section2.bullet3')}</li>
                <li>{t('therapistAgreement.section2.bullet4')}</li>
                <li>{t('therapistAgreement.section2.bullet5')}</li>
              </ul>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section2.closing')}</p>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section3.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section3.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section3.bullet1')}</li>
                <li>{t('therapistAgreement.section3.bullet2')}</li>
                <li>{t('therapistAgreement.section3.bullet3')}</li>
                <li>{t('therapistAgreement.section3.bullet4')}</li>
                <li>{t('therapistAgreement.section3.bullet5')}</li>
                <li>{t('therapistAgreement.section3.bullet6')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section4.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans
                  t={t}
                  i18nKey="therapistAgreement.section4.intro"
                  components={{ 1: <Link to="/dpa" className="text-primary hover:underline" /> }}
                />
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section4.bullet1')}</li>
                <li>{t('therapistAgreement.section4.bullet2')}</li>
                <li>{t('therapistAgreement.section4.bullet3')}</li>
                <li>{t('therapistAgreement.section4.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section5.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">
                <Trans t={t} i18nKey="therapistAgreement.section5.intro" components={{ 1: <strong /> }} />
              </p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section5.bullet1')}</li>
                <li>{t('therapistAgreement.section5.bullet2')}</li>
                <li>{t('therapistAgreement.section5.bullet3')}</li>
                <li>{t('therapistAgreement.section5.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section6.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section6.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section6.bullet1')}</li>
                <li>{t('therapistAgreement.section6.bullet2')}</li>
                <li>{t('therapistAgreement.section6.bullet3')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section7.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section7.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section7.bullet1')}</li>
                <li>{t('therapistAgreement.section7.bullet2')}</li>
                <li>{t('therapistAgreement.section7.bullet3')}</li>
                <li>{t('therapistAgreement.section7.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section8.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section8.body')}</p>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section9.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section9.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section9.bullet1')}</li>
                <li>{t('therapistAgreement.section9.bullet2')}</li>
                <li>{t('therapistAgreement.section9.bullet3')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section10.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section10.intro')}</p>
              <ul className="list-disc pl-6 space-y-1.5 text-muted-foreground">
                <li>{t('therapistAgreement.section10.bullet1')}</li>
                <li>{t('therapistAgreement.section10.bullet2')}</li>
                <li>{t('therapistAgreement.section10.bullet3')}</li>
                <li>{t('therapistAgreement.section10.bullet4')}</li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section11.title')}</h2>
              <p className="text-muted-foreground leading-relaxed">{t('therapistAgreement.section11.body')}</p>
            </section>

            <section className="space-y-3">
              <h2>{t('therapistAgreement.section12.title')}</h2>
              <ul className="list-none pl-0 space-y-1.5 text-muted-foreground">
                <li>
                  <Trans t={t} i18nKey="therapistAgreement.section12.email" components={{ 1: <a href="mailto:info@theralinkapp.me" className="text-primary hover:underline" /> }} />
                </li>
                <li>{t('therapistAgreement.section12.location')}</li>
              </ul>
            </section>
    </LegalPage>
  );
}
