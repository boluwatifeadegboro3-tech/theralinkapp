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
}

export async function exportWorkspacePDF({
  clientName,
  connectionDate,
  goals,
  milestones,
  observations,
  sessionNotes,
}: ExportWorkspacePDFOptions): Promise<void> {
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
  doc.text('Clinical Session Summary. CONFIDENTIAL', margin, 20);
  doc.setTextColor(0, 0, 0);
  y = 36;

  // ---- Client info ----
  writeLine(`Client: ${clientName}`, 11, true);
  writeLine(`Generated: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 9);
  if (connectionDate) {
    writeLine(`Connected since: ${new Date(connectionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 9);
  }
  y += sectionGap;

  // ---- Treatment Goals ----
  writeSectionHeader('Treatment Goals');
  if (goals.length === 0) {
    writeLine('No goals recorded.', 9);
  } else {
    goals.forEach((g) => {
      writeLine(`${g.done ? '✓' : '○'} ${g.text}${g.done ? ' (completed)' : ''}`, 9);
    });
  }
  y += sectionGap;

  // ---- Milestones ----
  writeSectionHeader('Therapy Milestones');
  if (milestones.length === 0) {
    writeLine('No milestones recorded.', 9);
  } else {
    milestones.forEach((m) => {
      writeLine(`• ${m}`, 9);
    });
  }
  y += sectionGap;

  // ---- Session Notes ----
  writeSectionHeader('Session Notes');
  if (sessionNotes.length === 0) {
    writeLine('No session notes recorded.', 9);
  } else {
    sessionNotes.forEach((note, idx) => {
      const dateStr = note.session_date
        ? new Date(note.session_date).toLocaleDateString('en-GB')
        : note.created_at
        ? new Date(note.created_at).toLocaleDateString('en-GB')
        : '.';
      const type = note.note_type ? ` [${note.note_type}]` : '';
      checkPageBreak(14);
      writeLine(`Session ${idx + 1}. ${dateStr}${type}`, 9, true);
      writeLine(note.content || '(No content)', 9);
      y += 3;
    });
  }
  y += sectionGap;

  // ---- Clinical Observations ----
  writeSectionHeader('Clinical Observations (Confidential)');
  if (!observations || observations.trim() === '') {
    writeLine('No clinical observations recorded.', 9);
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
      `Theralink. Confidential Clinical Record. Page ${i} of ${totalPages}`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    );
  }

  const safeName = clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const dateSlug = new Date().toISOString().slice(0, 10);
  doc.save(`theralink-session-summary-${safeName}-${dateSlug}.pdf`);
}
