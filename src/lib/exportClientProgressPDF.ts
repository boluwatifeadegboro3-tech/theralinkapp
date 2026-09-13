interface CheckInData {
  id: string;
  created_at: string;
  mood_int: number;
  stress_int: number;
  feeling_tags?: string[] | null;
}

interface AssignmentData {
  id: string;
  title: string;
  status: string;
  created_at: string;
}

interface ExportClientProgressPDFOptions {
  clientName: string;
  periodLabel: string; // e.g. "March 2026"
  checkIns: CheckInData[];
  assignments: AssignmentData[];
  sessionCount: number;
}

export async function exportClientProgressPDF({
  clientName,
  periodLabel,
  checkIns,
  assignments,
  sessionCount,
}: ExportClientProgressPDFOptions): Promise<void> {
  const { default: jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 20;
  const usableW = pageW - margin * 2;
  let y = margin;

  const lineH = 6;
  const sectionGap = 8;

  const checkPageBreak = (needed = 10) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeLine = (text: string, size = 10, isBold = false, color?: [number, number, number]) => {
    doc.setFontSize(size);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    if (color) doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, usableW) as string[];
    lines.forEach((line) => {
      checkPageBreak(lineH);
      doc.text(line, margin, y);
      y += lineH;
    });
    if (color) doc.setTextColor(0, 0, 0);
  };

  const writeSectionHeader = (title: string) => {
    checkPageBreak(16);
    y += 4;
    doc.setFillColor(245, 243, 255);
    doc.rect(margin - 3, y - 5, usableW + 6, 9, 'F');
    doc.setDrawColor(180, 160, 240);
    doc.rect(margin - 3, y - 5, usableW + 6, 9, 'S');
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(80, 50, 160);
    doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0);
    y += 8;
  };

  // ---- Header Banner ----
  doc.setFillColor(80, 50, 160);
  doc.rect(0, 0, pageW, 30, 'F');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('Theralink', margin, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Monthly Progress Report. ${periodLabel}`, margin, 21);
  doc.setTextColor(0, 0, 0);
  y = 40;

  // ---- Client & Period ----
  writeLine(`Client: ${clientName}`, 12, true);
  writeLine(`Report Period: ${periodLabel}`, 9);
  writeLine(`Generated: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`, 9);
  y += sectionGap;

  // ---- Summary Stats ----
  writeSectionHeader('Summary Statistics');

  const avgMood = checkIns.length
    ? (checkIns.reduce((s, c) => s + c.mood_int, 0) / checkIns.length).toFixed(1)
    : 'N/A';
  const avgStress = checkIns.length
    ? (checkIns.reduce((s, c) => s + c.stress_int, 0) / checkIns.length).toFixed(1)
    : 'N/A';
  const completedAssignments = assignments.filter(a => a.status === 'completed').length;
  const distressEvents = checkIns.filter(c => c.mood_int <= 2 || c.stress_int >= 8).length;

  const stats = [
    ['Total Check-ins', String(checkIns.length)],
    ['Average Mood', `${avgMood} / 10`],
    ['Average Stress', `${avgStress} / 10`],
    ['Sessions Completed', String(sessionCount)],
    ['Exercises Completed', `${completedAssignments} / ${assignments.length}`],
    ['Distress Events', String(distressEvents)],
  ];

  stats.forEach(([label, value]) => {
    checkPageBreak(lineH + 2);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(80, 80, 80);
    doc.text(label + ':', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);
    doc.text(value, margin + 60, y);
    y += lineH;
  });
  y += sectionGap;

  // ---- Mood Trend Table ----
  writeSectionHeader('Mood & Stress Log');

  if (checkIns.length === 0) {
    writeLine('No check in data for this period.', 9);
  } else {
    // Table header
    checkPageBreak(8);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(230, 225, 255);
    doc.rect(margin, y - 4, usableW, 7, 'F');
    doc.text('Date', margin + 2, y);
    doc.text('Mood', margin + 40, y);
    doc.text('Stress', margin + 60, y);
    doc.text('Tags', margin + 85, y);
    y += 5;

    checkIns.slice(0, 30).forEach((ci, idx) => {
      checkPageBreak(lineH);
      if (idx % 2 === 0) {
        doc.setFillColor(248, 248, 252);
        doc.rect(margin, y - 4, usableW, lineH, 'F');
      }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(60, 60, 60);

      const dateStr = new Date(ci.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      const tags = (ci.feeling_tags || []).slice(0, 3).join(', ');

      // Color-code mood
      const moodColor: [number, number, number] =
        ci.mood_int >= 7 ? [34, 139, 34] : ci.mood_int <= 3 ? [200, 40, 40] : [100, 100, 100];
      const stressColor: [number, number, number] =
        ci.stress_int >= 8 ? [200, 40, 40] : ci.stress_int >= 5 ? [200, 120, 40] : [34, 139, 34];

      doc.text(dateStr, margin + 2, y);
      doc.setTextColor(...moodColor);
      doc.text(String(ci.mood_int) + '/10', margin + 40, y);
      doc.setTextColor(...stressColor);
      doc.text(String(ci.stress_int) + '/10', margin + 60, y);
      doc.setTextColor(60, 60, 60);
      if (tags) doc.text(tags, margin + 85, y);
      y += lineH;
    });
    doc.setTextColor(0, 0, 0);
  }
  y += sectionGap;

  // ---- Top Feeling Tags ----
  const tagCounts: Record<string, number> = {};
  checkIns.forEach(ci => (ci.feeling_tags || []).forEach(t => {
    tagCounts[t] = (tagCounts[t] || 0) + 1;
  }));
  const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);

  if (topTags.length > 0) {
    writeSectionHeader('Top Emotional Themes');
    topTags.forEach(([tag, count]) => {
      checkPageBreak(lineH);
      const barW = Math.min((count / checkIns.length) * usableW * 0.4, usableW * 0.4);
      doc.setFillColor(180, 160, 240);
      doc.rect(margin, y - 3.5, barW, 5, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text(`${tag} (${count}x)`, margin + barW + 3, y);
      y += lineH;
    });
    y += sectionGap;
  }

  // ---- Assignments ----
  if (assignments.length > 0) {
    writeSectionHeader('Exercises & Assignments');
    assignments.forEach((a) => {
      checkPageBreak(lineH + 2);
      const statusIcon = a.status === 'completed' ? '✓' : '○';
      const statusColor: [number, number, number] = a.status === 'completed' ? [34, 139, 34] : [120, 120, 120];
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...statusColor);
      doc.text(statusIcon, margin, y);
      doc.setTextColor(0, 0, 0);
      const title = doc.splitTextToSize(a.title, usableW - 12) as string[];
      doc.text(title[0], margin + 8, y);
      y += lineH;
    });
  }

  // ---- Footer on all pages ----
  const totalPages = (doc.internal as unknown as { getNumberOfPages: () => number }).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Theralink. Confidential Progress Report. ${clientName}. ${periodLabel}. Page ${i} of ${totalPages}`,
      pageW / 2,
      pageH - 8,
      { align: 'center' }
    );
  }

  const safeName = clientName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const safePeriod = periodLabel.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`theralink-progress-${safeName}-${safePeriod}.pdf`);
}
