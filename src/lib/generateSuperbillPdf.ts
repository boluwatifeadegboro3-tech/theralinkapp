
import { pdfDateLanguage } from '@/lib/pdfWords';

interface SuperbillInput {
  therapistName: string;
  clientName: string;
  sessionDate: string;
  amount: number;
  currency: string;
  cptCode: string | null;
  diagnosisCode: string | null;
  paidStatus: string;
  /** Practitioner credentials rows, e.g. [['NPI','123…']]. */
  practitionerRows?: Array<[string, string]>;
  copy: {
    title: string;
    generatedOn: (date: string) => string;
    therapist: string;
    client: string;
    sessionDate: string;
    cptCode: string;
    diagnosisCode: string;
    amount: string;
    paymentStatus: string;
    disclaimer: string;
  };
}

/**
 * Generates a one-page superbill-style receipt PDF for a single session
 * charge, reusing the same lazy-jsPDF + margin/heading/body helper pattern
 * already established in ClientDataExportCard.tsx. Entirely client-side —
 * no new edge function, since RLS already lets the client read everything
 * this needs.
 */
export async function generateSuperbillPdf(input: SuperbillInput) {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 18;
  const usableW = pageW - margin * 2;
  let y = margin;

  const writeHeading = (text: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(30, 30, 30);
    doc.text(text, margin, y);
    y += 6;
    doc.setDrawColor(210);
    doc.line(margin, y, margin + usableW, y);
    y += 4;
  };

  const writeRow = (label: string, value: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(55, 55, 55);
    doc.text(label, margin, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(20, 20, 20);
    doc.text(value, margin + 55, y);
    y += 6;
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(20, 20, 20);
  doc.text(input.copy.title, margin, y);
  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(input.copy.generatedOn(new Date().toLocaleString(pdfDateLanguage())), margin, y);
  y += 8;

  writeHeading(input.copy.therapist);
  writeRow(input.copy.therapist, input.therapistName);
  for (const [label, value] of input.practitionerRows ?? []) {
    for (const [i, line] of (doc.splitTextToSize(value, usableW - 55) as string[]).entries()) {
      writeRow(i === 0 ? label : '', line);
    }
  }
  writeRow(input.copy.client, input.clientName);
  y += 2;

  writeHeading(input.copy.sessionDate);
  writeRow(input.copy.sessionDate, input.sessionDate);
  writeRow(input.copy.amount, `${input.amount.toFixed(2)} ${input.currency.toUpperCase()}`);
  if (input.cptCode) writeRow(input.copy.cptCode, input.cptCode);
  if (input.diagnosisCode) writeRow(input.copy.diagnosisCode, input.diagnosisCode);
  writeRow(input.copy.paymentStatus, input.paidStatus);
  y += 4;

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(130);
  const lines = doc.splitTextToSize(input.copy.disclaimer, usableW);
  for (const line of lines) {
    doc.text(line, margin, y);
    y += 4;
  }

  doc.save(`theralink-receipt-${input.sessionDate}.pdf`);
}
