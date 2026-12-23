import { jsPDF } from 'jspdf';
import { dateLanguage } from '@/lib/dateFormat';

/** A simple, printable certificate for finishing every day of a programme. */
export function downloadCourseCertificate(opts: { name: string; course: string; completedOn: Date }) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.setDrawColor(53, 140, 98); doc.setLineWidth(3); doc.rect(30, 30, w - 60, h - 60);
  doc.setLineWidth(0.8); doc.rect(42, 42, w - 84, h - 84);
  doc.setTextColor(53, 140, 98); doc.setFont('times', 'normal'); doc.setFontSize(18);
  doc.text('Theralink', w / 2, 110, { align: 'center' });
  doc.setTextColor(30, 30, 30); doc.setFontSize(40);
  doc.text('Certificate of completion', w / 2, 175, { align: 'center' });
  doc.setFontSize(14); doc.setTextColor(90, 90, 90);
  doc.text('This is to celebrate that', w / 2, 230, { align: 'center' });
  doc.setFontSize(30); doc.setTextColor(30, 30, 30);
  doc.text(opts.name || 'You', w / 2, 280, { align: 'center' });
  doc.setFontSize(14); doc.setTextColor(90, 90, 90);
  doc.text('completed every day of the programme', w / 2, 320, { align: 'center' });
  doc.setFontSize(22); doc.setTextColor(53, 140, 98);
  doc.text(opts.course, w / 2, 358, { align: 'center', maxWidth: w - 160 });
  doc.setFontSize(12); doc.setTextColor(90, 90, 90);
  doc.text(`Completed on ${opts.completedOn.toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'long', year: 'numeric' })}`, w / 2, 430, { align: 'center' });
  doc.setFontSize(9);
  doc.text('A self-guided wellbeing programme. This certificate is not a clinical qualification.', w / 2, h - 70, { align: 'center' });
  doc.save(`${opts.course.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-certificate.pdf`);
}
