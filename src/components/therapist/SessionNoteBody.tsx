import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { parseNoteSections } from '@/lib/sessionNoteSections';

/** One session note to read: its parts under plain headings, what was agreed, and the focus for next time. */
export function SessionNoteBody({ text, agreed, focus }: { text: string; agreed: string[]; focus: string | null }) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const sections = parseNoteSections(text);
  const soapHeading: Record<string, string> = {
    S: t('sessionNotes.soap.s', 'What they said'),
    O: t('sessionNotes.soap.o', 'What you noticed'),
    A: t('sessionNotes.soap.aShort', 'Assessment'),
    P: t('sessionNotes.soap.p', 'Plan'),
  };
  const kicker = 'font-sans text-[15px] font-semibold text-foreground';
  if (sections.length === 0 && agreed.length === 0 && !focus) return <p className="text-[16px] text-muted-foreground">{t('sessionNotes.noDetailsRecorded')}</p>;
  return (
    <div className="space-y-4">
      {sections.map((section, i) => (
        <div key={i}>
          {(section.soapKey || section.heading) && <h3 className={kicker}>{section.soapKey ? soapHeading[section.soapKey] : section.heading}</h3>}
          {section.blocks.map((block, j) => block.kind === 'list' ? (
            <ul key={j} className="mt-1 list-disc space-y-0.5 pl-5 text-[16px] leading-relaxed text-foreground">
              {block.lines.map((line, k) => <li key={k}>{line}</li>)}
            </ul>
          ) : (
            <p key={j} className="mt-1 text-[16px] leading-relaxed text-foreground">{block.lines.join(' ')}</p>
          ))}
        </div>
      ))}
      {agreed.length > 0 && (
        <div>
          <h3 className={kicker}>{say('What you agreed')}</h3>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[16px] leading-relaxed text-foreground">
            {agreed.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      )}
      {focus && (
        <p className="rounded-[14px] bg-sage-pale px-4 py-3 text-[16px] leading-relaxed text-foreground">
          <span className="font-semibold">{t('sessionNotes.focusNextTime', 'Focus next time')}:</span> {focus}
        </p>
      )}
    </div>
  );
}
