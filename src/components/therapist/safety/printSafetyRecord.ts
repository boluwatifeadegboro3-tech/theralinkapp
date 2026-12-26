import i18n from '@/i18n';
import type { Say } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { recordSections, type SafetyAddition, type SafetyRecord } from '@/lib/therapistSafety';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const when = (iso: string) => format(new Date(iso), 'd MMMM yyyy, HH:mm');

/** The record as a page. Exported for its test. */
export function safetyRecordHtml({ record, additions, title, name, say }: { record: SafetyRecord; additions: SafetyAddition[]; title: string; name: string; say: Say }): string {
  const part = (heading: string, body: string) => `<h2>${esc(heading)}</h2><p>${esc(body)}</p>`;
  return `<!doctype html><html lang="${esc(i18n.language || 'en')}" dir="${i18n.dir()}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:32px auto;color:#292520;line-height:1.55}h1{font-size:22px;margin-bottom:4px}h2{font-size:14px;margin:20px 0 4px;color:#5a534b}p{margin:0;white-space:pre-line;overflow-wrap:anywhere}small{color:#5a534b}</style></head><body>
<h1>${esc(title)}</h1><small>${esc(name)}<br>${esc(when(record.saved_at ?? record.created_at))}<br>${esc(say('Confidential'))}</small>
${recordSections(record, name, say).filter((s) => s.body).map((s) => part(s.title, s.body)).join('')}
${record.review_on ? part(say('Look at this again on'), format(new Date(`${record.review_on}T12:00:00`), 'd MMMM yyyy')) : ''}
${additions.map((a) => part(`${say('Added later')}, ${when(a.created_at)}`, a.body)).join('')}
</body></html>`;
}

/**
 * Opens the print screen, where it can be saved as a PDF. Printing (not the PDF
 * maker) because that holds only Western European letters, and a record must
 * show every word exactly as it was written, in any language.
 */
export function printSafetyRecord(input: Parameters<typeof safetyRecordHtml>[0]) {
  // A hidden frame: pop-up windows are blocked on phones and installed apps.
  document.getElementById('tl-print-frame')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'tl-print-frame';
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(frame);
  const w = frame.contentWindow;
  if (!w) return;
  w.document.open();
  w.document.write(safetyRecordHtml(input));
  w.document.close();
  // The page holds private words: it goes as soon as the print screen closes.
  w.onafterprint = () => frame.remove();
  setTimeout(() => { w.focus(); w.print(); }, 250);
}
