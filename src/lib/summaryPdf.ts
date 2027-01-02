import { wrapText } from './courseCertificate';

/** A4, in page units; drawn this many times sharper for printing. */
const PAGE = { width: 794, height: 1123 };
const SHARPNESS = 2;
const MARGIN = 72;
const SERIF = "'Source Serif 4', Georgia, serif";
const SANS = "Figtree, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export interface SummaryPart { heading: string; lines: string[] }

/**
 * Saves a plain summary as a PDF. Like the certificate it is drawn by the
 * browser, so every language comes out whole, and it is a file rather than a
 * print window, which previews and some phones block without saying so.
 */
export async function saveSummaryPdf({ title, note, parts, rtl, file }: { title: string; note: string; parts: SummaryPart[]; rtl: boolean; file: string }) {
  const everything = [title, note, ...parts.flatMap((p) => [p.heading, ...p.lines])].join('');
  const [{ jsPDF }] = await Promise.all([
    import('jspdf'),
    document.fonts?.load(`400 28px 'Source Serif 4'`, `Theralink${everything}`).catch(() => undefined),
    document.fonts?.load('400 16px Figtree', everything).catch(() => undefined),
  ]);
  const max = PAGE.width - MARGIN * 2;
  const x = rtl ? PAGE.width - MARGIN : MARGIN;
  const pages: HTMLCanvasElement[] = [];
  let pen!: CanvasRenderingContext2D;
  let y = 0;
  const newPage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE.width * SHARPNESS;
    canvas.height = PAGE.height * SHARPNESS;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot draw the summary');
    context.scale(SHARPNESS, SHARPNESS);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, PAGE.width, PAGE.height);
    context.direction = rtl ? 'rtl' : 'ltr';
    context.textAlign = rtl ? 'right' : 'left';
    context.textBaseline = 'alphabetic';
    pages.push(canvas);
    pen = context;
    y = MARGIN;
  };
  const write = (text: string, size: number, font: string, colour: string, before: number, keepWith = 0) => {
    const set = () => { pen.font = `400 ${size}px ${font}`; pen.fillStyle = colour; };
    set();
    const lines = wrapText(text, (part) => pen.measureText(part).width, max);
    y += before;
    lines.forEach((line, i) => {
      // A heading is never left alone at the foot of a page.
      if (y + size * 1.5 + (i === 0 ? keepWith : 0) > PAGE.height - MARGIN) { newPage(); set(); }
      y += size * 1.5;
      pen.fillText(line, x, y);
    });
  };
  newPage();
  write('Theralink', 20, SERIF, '#1f4736', 0);
  write(title, 30, SERIF, '#2a2620', 18);
  write(note, 14, SANS, '#5c554b', 4);
  for (const part of parts) {
    write(part.heading, 20, SERIF, '#1f4736', 26, 40);
    for (const line of part.lines) write(line, 16, SANS, '#2a2620', 6);
  }
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setProperties({ title });
  pages.forEach((canvas, i) => {
    if (i > 0) doc.addPage();
    doc.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight());
  });
  doc.save(file);
}
