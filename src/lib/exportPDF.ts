import { inEnglish, type Say } from '@/i18n/plain';
import { pdfDateLanguage, pdfSay } from './pdfWords';
interface Goal {
  id: string;
  text: string;
  done: boolean;
  addedAt: string;
}

interface SessionNote {
  id: string;
  session_date?: string;
  created_at?: string;
  note_type?: string;
  content: string;
}

interface ExportWorkspacePDFOptions {
  clientName: string;
  connectionDate?: string | null;
  goals: Goal[];
  milestones: string[];
  observations: string;
  sessionNotes: SessionNote[];
  say?: Say;
}

export async function exportWorkspacePDF({
  clientName,
  connectionDate,
  goals,
  milestones,
  observations,
  sessionNotes,
  say: speak = inEnglish,
}: ExportWorkspacePDFOptions): Promise<void> {
  const say = pdfSay(speak, inEnglish);
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 20;
  const usableW = pageW - margin * 2;
  let y = margin;

  const lineH = 6;
  const sectionGap = 10;

  const checkPageBreak = (needed = 10) => {
    if (y + needed > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeLine = (text: string, size = 10, isBold = false) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, usableW) as string[];
    lines.forEach((line) => {
      checkPageBreak(lineH);
      doc.text(line, margin, y);
      y += lineH;
    });
  };

  const writeSectionHeader = (title: string) => {
    checkPageBreak(14);
    y += 4;
    doc.setFillColor(240, 240, 248);
    doc.rect(margin - 3, y - 5, usableW + 6, 9, 'F');
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(60, 60, 120);
    doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0);
    y += 7;
  };

  // ---- Header ----
  doc.setFillColor(100, 80, 200);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('Theralink', margin, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(say('Clinical Session Summary. CONFIDENTIAL'), margin, 20);
  doc.setTextColor(0, 0, 0);
  y = 36;

  // ---- Client info ----
  writeLine(say('Client: {{name}}', { name: clientName }), 11, true);
  writeLine(say('Generated: {{date}}', { date: new Date().toLocaleDateString(pdfDateLanguage(), { day: 'numeric', month: 'long', year: 'numeric' }) }), 9);
  if (connectionDate) {
    writeLine(say('Connected since: {{date}}', { date: new Date(connectionDate).toLocaleDateString(pdfDateLanguage(), { day: 'numeric', month: 'long', year: 'numeric' }) }), 9);
  }
  y += sectionGap;

  // ---- Treatment Goals ----
  writeSectionHeader(say('Treatment Goals'));
  if (goals.length === 0) {
    writeLine(say('No goals recorded.'), 9);
  } else {
    goals.forEach((g) => {
      writeLine(`${g.done ? '[x]' : '[ ]'} ${g.text}${g.done ? ` (${say('completed')})` : ''}`, 9);
    });
  }
  y += sectionGap;

  // ---- Milestones ----
  writeSectionHeader(say('Therapy Milestones'));
  if (milestones.length === 0) {
    writeLine(say('No milestones recorded.'), 9);
  } else {
    milestones.forEach((m) => {
      writeLine(`• ${m}`, 9);
    });
  }
  y += sectionGap;

  // ---- Session Notes ----
  writeSectionHeader(say('Session Notes'));
  if (sessionNotes.length === 0) {
    writeLine(say('No session notes recorded.'), 9);
  } else {
    sessionNotes.forEach((note, idx) => {
      const dateStr = note.session_date
        ? new Date(note.session_date).toLocaleDateString(pdfDateLanguage())
        : note.created_at
        ? new Date(note.created_at).toLocaleDateString(pdfDateLanguage())
        : '.';
      const type = note.note_type ? ` [${note.note_type}]` : '';
      checkPageBreak(14);
      writeLine(`${say('Session {{number}}', { number: idx + 1 })}. ${dateStr}${type}`, 9, true);
      writeLine(note.content || say('No session notes recorded.'), 9);
      y += 3;
    });
  }
  y += sectionGap;

  // ---- Clinical Observations ----
  writeSectionHeader(say('Clinical Observations (Confidential)'));
  if (!observations || observations.trim() === '') {
    writeLine(say('No clinical observations recorded.'), 9);
  } else {
    writeLine(observations, 9);
  }

  // ---- Footer on all pages ----
  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150, 150, 150);
    doc.text(
      say('Theralink. Confidential Clinical Record. Page {{page}} of {{total}}', { page: i, total: totalPages }),
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    );
  }

  const safeName = clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const dateSlug = new Date().toISOString().slice(0, 10);
  doc.save(`theralink-session-summary-${safeName}-${dateSlug}.pdf`);
}
