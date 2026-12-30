import type { Say } from '@/i18n/plain';
import { dateLanguage } from './dateFormat';

/** A4 on its side, in page units; the picture is drawn this many times sharper for printing. */
const PAGE = { width: 1123, height: 794 };
const SHARPNESS = 2.5;
const PHOTO = 374;
const SERIF = "'Source Serif 4', Georgia, serif";
const SANS = "Figtree, system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const INK = { page: '#f7f3ee', dark: '#2a2620', soft: '#5c554b', green: '#1f4736', line: '#d9cfbf' };

/** Newer than the browser list our types are written for. */
type WordSplitter = new (language: undefined, options: { granularity: 'word' }) => { segment(text: string): Iterable<{ segment: string }> };

/** Breaks a text into lines, at words where the language writes spaces and between word parts where it does not. */
export function wrapText(text: string, widthOf: (part: string) => number, max: number): string[] {
  const Segmenter = (Intl as unknown as { Segmenter?: WordSplitter }).Segmenter;
  const parts = Segmenter
    ? Array.from(new Segmenter(undefined, { granularity: 'word' }).segment(text), (s) => s.segment)
    : text.split(/(?<=\s)/);
  const lines: string[] = [];
  let line = '';
  for (const part of parts) {
    // A comma or full stop never starts a line of its own.
    if (line.trim() && /[\p{L}\p{N}]/u.test(part) && widthOf((line + part).trim()) > max) {
      lines.push(line.trim());
      line = part;
    } else {
      line += part;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

/** The largest size, going down from `size`, at which the text fits in so many lines. */
export function fitText(text: string, size: number, smallest: number, maxLines: number, max: number, widthAt: (size: number) => (part: string) => number) {
  for (let s = size; ; s -= 2) {
    const widthOf = widthAt(s);
    const lines = wrapText(text, widthOf, max);
    if (s <= smallest || (lines.length <= maxLines && lines.every((l) => widthOf(l) <= max))) return { size: s, lines };
  }
}

function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

interface Certificate {
  name: string;
  /** The course's name in the person's language. */
  course: string;
  photo: string;
  completedOn: Date;
  rtl: boolean;
  say: Say;
}

/**
 * A printable certificate for finishing a course. It is drawn by the browser
 * rather than written with the PDF maker's own letters, which only cover
 * Western Europe, so every language and every name comes out whole.
 */
export async function downloadCourseCertificate({ name, course, photo, completedOn, rtl, say }: Certificate) {
  const person = name.trim();
  const title = say('Certificate of completion');
  const finished = say('finished the course');
  const date = completedOn.toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'long', year: 'numeric' });
  const note = say('A self-guided wellbeing programme. This certificate is not a clinical qualification.');

  const [{ jsPDF }, picture] = await Promise.all([
    import('jspdf'),
    photo ? loadPhoto(photo) : null,
    document.fonts?.load(`400 64px 'Source Serif 4'`, `Theralink${person}${course}${title}`).catch(() => undefined),
    document.fonts?.load('400 17px Figtree', `${title}${finished}${date}${note}`).catch(() => undefined),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(PAGE.width * SHARPNESS);
  canvas.height = Math.round(PAGE.height * SHARPNESS);
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('This browser cannot draw the certificate');
  pen.scale(SHARPNESS, SHARPNESS);
  pen.fillStyle = INK.page;
  pen.fillRect(0, 0, PAGE.width, PAGE.height);

  // The photo stands where reading begins: left, or right for languages written from the right.
  const photoX = rtl ? PAGE.width - PHOTO : 0;
  pen.fillStyle = INK.green;
  pen.fillRect(photoX, 0, PHOTO, PAGE.height);
  if (picture) {
    const zoom = Math.max(PHOTO / picture.naturalWidth, PAGE.height / picture.naturalHeight);
    const w = PHOTO / zoom;
    const h = PAGE.height / zoom;
    pen.drawImage(picture, (picture.naturalWidth - w) / 2, (picture.naturalHeight - h) / 2, w, h, photoX, 0, PHOTO, PAGE.height);
  }

  const margin = 70;
  const max = PAGE.width - PHOTO - margin * 2;
  const x = rtl ? photoX - margin : PHOTO + margin;
  pen.direction = rtl ? 'rtl' : 'ltr';
  pen.textAlign = rtl ? 'right' : 'left';
  pen.textBaseline = 'alphabetic';

  const widthAt = (font: string) => (size: number) => {
    pen.font = `400 ${size}px ${font}`;
    return (part: string) => pen.measureText(part).width;
  };
  const write = (text: string, y: number, font: string, colour: string, size: number, smallest: number, maxLines: number, lineHeight: number) => {
    const fitted = fitText(text, size, smallest, maxLines, max, widthAt(font));
    pen.font = `400 ${fitted.size}px ${font}`;
    pen.fillStyle = colour;
    fitted.lines.forEach((line, i) => pen.fillText(line, x, y + i * fitted.size * lineHeight));
    return y + (fitted.lines.length - 1) * fitted.size * lineHeight;
  };

  write('Theralink', 92, SERIF, INK.green, 28, 28, 1, 1);
  let y: number;
  if (person) {
    y = write(title, 220, SANS, INK.soft, 21, 14, 1, 1.4);
    y = write(person, y + 84, SERIF, INK.dark, 76, 34, 2, 1.12);
    y = write(finished, y + 60, SANS, INK.soft, 21, 14, 1, 1.4);
  } else {
    y = write(title, 270, SERIF, INK.dark, 58, 34, 2, 1.12) + 16;
  }
  write(course, y + 52, SERIF, INK.green, 42, 24, 3, 1.2);

  pen.fillStyle = INK.line;
  pen.fillRect(rtl ? x - max : x, 656, max, 1);
  write(date, 694, SANS, INK.dark, 19, 14, 1, 1.4);
  write(note, 722, SANS, INK.soft, 14, 11, 2, 1.4);

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setProperties({ title: `${title}: ${course}` });
  doc.addImage(canvas.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight());
  // Some devices refuse other letters in a file's name.
  const file = course.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theralink';
  doc.save(`${file}-certificate.pdf`);
}
