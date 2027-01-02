import { useState, type ReactNode } from 'react';
import { isThisYear, subDays } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown } from 'lucide-react';
import {
  EXAMPLE_ABOUT, EXAMPLE_BRIEF, EXAMPLE_CHECKUPS, EXAMPLE_DAYS, EXAMPLE_ENTRIES, EXAMPLE_HELPS, EXAMPLE_INTRO, EXAMPLE_NOTES, EXAMPLE_PLAN,
  EXAMPLE_SENT, EXAMPLE_TOPICS, splitSource,
} from '@/config/exampleClient';
import { Button } from '@/components/ui/button';
import { getAssessmentInfo, getSeverityLabel } from '@/hooks/useClinicalAssessments';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import type { GuideBrief } from '@/lib/sessionBrief';
import { BriefCard } from './BriefCard';
import { TileGrid, type ClientSection } from './ClientTiles';
import { ClientActions, PartPhoto } from './PartPhoto';
import { GuideBriefView } from './GuideBriefView';
import { OpenRow, PartTabs, RowGroup, rowNote, rowTitle } from './PartTabs';

type Part = ClientSection | 'prep' | 'brief' | 'payments' | 'safety';
const card = 'overflow-hidden rounded-[22px] border border-card-border bg-card';
const heading = 'px-1 font-display text-[26px] leading-tight text-foreground';
const small = 'text-[13px] text-muted-foreground';

const onDay = (daysAgo: number) => subDays(new Date(), daysAgo);
const shortDay = (daysAgo: number) => format(onDay(daysAgo), 'EEE d MMM');
const noteDay = (daysAgo: number) => format(onDay(daysAgo), isThisYear(onDay(daysAgo)) ? 'd MMM' : 'd MMM yyyy');

/** One line on what this part does for the therapist. */
function Helps({ children }: { children: ReactNode }) {
  return <p className="rounded-[20px] bg-sage-pale px-5 py-4 text-[15px] leading-relaxed text-forest">{children}</p>;
}

/** A row that opens to the words inside. */
function Fold({ id, title, detail, startOpen = false, children }: { id: string; startOpen?: boolean; title: string; detail: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  return (
    <li className={card}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] text-muted-foreground">{detail}</span>
          <span className="mt-1 block font-display text-[20px] leading-snug text-foreground">{title}</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div id={id} hidden={!open} className="space-y-4 px-5 pb-5">{children}</div>
    </li>
  );
}

/** Done or not, said in words as well as drawn. */
function Tick({ done }: { done: boolean }) {
  const say = useSay();
  return (
    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${done ? 'border-forest bg-forest text-forest-foreground' : 'border-border'}`}>
      {done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      <span className="sr-only">{done ? say('Done') : say('Not started')}</span>
    </span>
  );
}

/**
 * The example client's page: the same parts as a real one, already filled in.
 * It reads and saves nothing, so an example can never be mistaken for a record.
 */
export default function ExampleClient({ name, part, onOpen }: { /** What the therapist called them. */ name: string; part: Part; onOpen: (part: Part) => void }) {
  const say = useSay();
  const { read: readText } = useReading();
  // The written example is about Alex; the therapist may have given another name.
  const read = (text: string) => readText(text).split('Alex').join(name);
  const { t } = useTranslation(['therapist', 'assessments']);
  const waiting = EXAMPLE_TOPICS.length;
  const [place, setPlace] = useState<'days' | 'checkups' | 'about' | 'sent'>('days');
  const [earlier, setEarlier] = useState(false);

  const source = (from: string) => { const { kind, daysAgo } = splitSource(from); return `${read(kind)} · ${shortDay(daysAgo)}`; };
  const brief: GuideBrief = {
    ...EXAMPLE_BRIEF,
    short: read(EXAMPLE_BRIEF.short ?? ''),
    since: read(EXAMPLE_BRIEF.since),
    days: EXAMPLE_DAYS.map((d) => ({ day: shortDay(d.daysAgo), text: read(d.text), felt: d.felt.map(read).join(', ') })),
    points: EXAMPLE_BRIEF.points.map((p) => ({ title: read(p.title), why: read(p.why), said: p.said.map((q) => ({ text: read(q.text), source: source(q.source) })), ask: p.ask.map(read) })),
    theirs: EXAMPLE_BRIEF.theirs?.map((x) => ({ title: read(x.title), about: read(x.about), source: source(x.source) })),
    focus: EXAMPLE_BRIEF.focus?.map((x) => ({ title: read(x.title), why: read(x.why), send: x.send })),
    fromLast: EXAMPLE_BRIEF.fromLast.map((x) => ({ status: x.status, agreed: read(x.agreed), since: read(x.since) })),
    helped: EXAMPLE_BRIEF.helped.map((h) => ({ what: read(h.what), said: read(h.said), source: source(h.source) })),
    changed: EXAMPLE_BRIEF.changed.map((c) => ({ tag: c.tag, text: read(c.text) })),
  };

  if (part === 'brief') {
    return (
      <div className="space-y-4">
        <PartPhoto second part="clinical" name={name} title={t('workspace.tabs.brief', 'Before the session')} />
        <Helps>{read(EXAMPLE_HELPS.brief)}</Helps>
        <GuideBriefView brief={brief} clientName={name} safety={<p className="rounded-[18px] bg-sage-pale px-5 py-3.5 text-[15.5px] leading-relaxed text-foreground">{say('No open safety flags. This is not an all clear: ask as you normally would.')}</p>} />
      </div>
    );
  }

  if (part === 'shared') {
    const days = [...new Set(EXAMPLE_ENTRIES.map((e) => e.daysAgo))];
    return (
      <div className="space-y-6">
        <Helps>{read(EXAMPLE_HELPS.shared)}</Helps>
        <PartTabs label={t('workspace.tabs.sharedShort', 'Shared')} value={place} onChange={(id) => setPlace(id)} tabs={[
          { id: 'days', label: say('Day by day') },
          { id: 'checkups', label: say('Check-ups') },
          { id: 'about', label: say('About {{name}}', { name }) },
          { id: 'sent', label: say('You sent') },
        ]} />
        {place === 'days' && days.map((day) => (
          <RowGroup key={day} title={format(onDay(day), 'EEEE d MMMM')}>
            {EXAMPLE_ENTRIES.filter((e) => e.daysAgo === day).map((e) => (
              <OpenRow
                key={e.title}
                startOpen={e === EXAMPLE_ENTRIES[0]}
                closed={() => (
                  <>
                    <span className="block text-[14.5px] text-muted-foreground">{read(e.label)}</span>{' '}
                    <span className={`mt-0.5 ${rowTitle}`}>{read(e.title)}</span>{' '}
                    {e.felt && <span className={rowNote}>{e.felt.map(read).join(', ')}</span>}
                  </>
                )}
                open={(
                  <div className="space-y-4">
                    {e.lines.map((line, j) => (
                      <div key={j}>
                        {line.ask && <p className="text-[14.5px] text-muted-foreground">{read(line.ask)}</p>}
                        <p className="mt-1 font-display text-[18px] leading-relaxed text-foreground">{read(line.text)}</p>
                      </div>
                    ))}
                    <Button variant="outline" className="h-12 rounded-full px-6" aria-label={`${say('Write a note on this')}: ${read(e.title)}`} onClick={() => onOpen('clinical')}>{say('Write a note on this')}</Button>
                  </div>
                )}
              />
            ))}
          </RowGroup>
        ))}
        {place === 'checkups' && (
          <RowGroup title={say('Check-up results')}>
            {EXAMPLE_CHECKUPS.map((c) => {
              const info = getAssessmentInfo(t, c.type);
              const line = (score: number, daysAgo: number) => `${say('{{score}} of {{max}}', { score, max: c.max })}, ${getSeverityLabel(t, info.getSeverity(score))}. ${noteDay(daysAgo)}`;
              return (
                <li key={c.type} className="px-5 py-4 sm:px-6">
                  <span className={rowTitle}>{info.name}</span>
                  <span className={rowNote}>{line(c.score, c.daysAgo)}</span>
                  <span className={rowNote}>{say('Before that')}: {line(c.before, c.beforeDaysAgo)}</span>
                </li>
              );
            })}
          </RowGroup>
        )}
        {place === 'about' && (
          <>
            <RowGroup title={say('What they want help with')}>
              {EXAMPLE_ABOUT.helpWith.map((x) => <li key={x} className="px-5 py-4 sm:px-6"><span className={rowTitle}>{read(x)}</span></li>)}
            </RowGroup>
            <RowGroup title={say('Steps they finished')}>
              {EXAMPLE_ABOUT.steps.map((x) => <li key={x.text} className="px-5 py-4 sm:px-6"><span className={rowTitle}>{read(x.text)}</span><span className={rowNote}>{noteDay(x.daysAgo)}. {t('clientDetail.helped')}</span></li>)}
            </RowGroup>
          </>
        )}
        {place === 'sent' && [false, true].map((done) => (
          <RowGroup key={String(done)} title={done ? say('Done') : say('Waiting')}>
            {EXAMPLE_SENT.filter((x) => x.done === done).map((x) => <li key={x.title} className="px-5 py-4 sm:px-6"><span className={rowTitle}>{read(x.title)}</span><span className={rowNote}>{read(x.detail)}</span></li>)}
          </RowGroup>
        ))}
      </div>
    );
  }

  if (part === 'topics') {
    return (
      <div className="space-y-6">
        <Helps>{read(EXAMPLE_HELPS.topics)}</Helps>
        <section aria-labelledby="ex-topics" className="space-y-3">
          <h2 id="ex-topics" className={heading}>{say('Topics for next session')}</h2>
          <ul className="space-y-3">
            {EXAMPLE_TOPICS.map((topic) => (
              <li key={topic.text} className={`${card} px-5 py-5`}>
                <h3 className="font-display text-[21px] font-normal leading-snug text-foreground">{read(topic.text)}</h3>
                <p className="mt-1 text-[14.5px] text-muted-foreground">{topic.byClient ? say('Added by {{other}}', { other: name }) : say('Added by you')}, {shortDay(topic.daysAgo)}</p>
                <p className="mt-3 text-[16px] leading-relaxed text-foreground">{read(topic.about)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  if (part === 'clinical' || part === 'safety') {
    return (
      <div className="space-y-6">
        <Helps>{read(EXAMPLE_HELPS.clinical)}</Helps>
        <button type="button" onClick={() => setEarlier(!earlier)} className="min-h-11 px-1 text-[16px] font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
          {earlier ? say('Write a note') : say('Earlier notes')}
        </button>
        {/* Where a real note is written, drawn and not a form: an example never takes anyone's words. */}
        {!earlier && <section aria-labelledby="ex-write" className={`${card} px-5 py-6 sm:px-6`}>
          <h2 id="ex-write" className="font-display text-[26px] leading-tight text-foreground">{say('Write a note')}</h2>
          <p className="mt-1 text-[15px] text-muted-foreground">{say('Only you can see this.')}</p>
          <dl className="mt-5 space-y-5">
            {[
              [t('sessionNotes.soap.s', 'What they said'), t('sessionNotes.soap.sHint', 'Their words, how the week felt…')],
              [t('sessionNotes.soap.o', 'What you noticed'), t('sessionNotes.soap.oHint', 'Presentation, affect, engagement…')],
              [t('sessionNotes.soap.a', 'Your assessment'), t('sessionNotes.soap.aHint', 'Progress, risk, formulation…')],
              [t('sessionNotes.soap.p', 'Plan'), t('sessionNotes.soap.pHint', 'Next steps, interventions…')],
              [say('What you agreed'), say('One step per line. It comes back in the next brief.')],
              [t('sessionNotes.focusNextTime', 'Focus next time'), say('What to pick up when you meet again')],
            ].map(([name, hint]) => (
              <div key={name}>
                <dt className="text-[15px] font-semibold text-foreground">{name}</dt>
                <dd className="mt-2 min-h-[64px] rounded-[16px] border border-border bg-background px-4 py-3 text-[16px] text-muted-foreground">{hint}</dd>
              </div>
            ))}
          </dl>
        </section>}
        {earlier && <section aria-labelledby="ex-notes" className="space-y-3">
          <h2 id="ex-notes" className={heading}>{say('Earlier notes')}</h2>
          <ul className="space-y-3">
            {EXAMPLE_NOTES.map((note, i) => (
              <Fold key={note.title} startOpen={i === 0} id={`ex-note-${i}`} title={read(note.title)} detail={`${noteDay(note.daysAgo)} · ${read(note.themes)}`}>
                {note.parts.map((p) => (
                  <div key={p.heading}>
                    <h3 className="text-[14px] font-semibold text-muted-foreground">{read(p.heading)}</h3>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-foreground">{p.lines.map((l) => <li key={l}>{read(l)}</li>)}</ul>
                  </div>
                ))}
                <p className="rounded-xl bg-sage-pale/60 px-4 py-3 text-[15px] text-foreground"><span className="font-semibold">{t('sessionNotes.focusNextTime', 'Focus next time')}:</span> {read(note.next)}</p>
              </Fold>
            ))}
          </ul>
        </section>}
      </div>
    );
  }

  if (part === 'plan') {
    return (
      <div className="space-y-6">
        <Helps>{read(EXAMPLE_HELPS.plan)}</Helps>
        <section aria-labelledby="ex-plan" className="space-y-3">
          <h2 id="ex-plan" className={heading}>{say('Treatment plan')}</h2>
          <dl className={`${card} space-y-4 px-5 py-5 text-[15.5px] leading-relaxed`}>
            <div><dt className={small}>{say('What we are working on')}</dt><dd className="mt-1 text-foreground">{read(EXAMPLE_PLAN.working)}</dd></div>
            <div><dt className={small}>{say('Approach')}</dt><dd className="mt-1 text-foreground">{read(EXAMPLE_PLAN.approach)}</dd></div>
          </dl>
        </section>
        <section aria-labelledby="ex-goals" className="space-y-3">
          <h2 id="ex-goals" className={heading}>{say('Goals')}</h2>
          {EXAMPLE_PLAN.goals.map((goal) => (
            <div key={goal.text} className={`${card} px-5 py-5`}>
              <h3 className="font-display text-[20px] font-normal leading-snug text-foreground">{read(goal.text)}</h3>
              <ul className="mt-3.5 space-y-3">
                {goal.steps.map((step) => <li key={step.text} className="flex items-start gap-3 text-[16px] text-foreground"><Tick done={step.done} /><span>{read(step.text)}<span className="block text-[14.5px] text-muted-foreground">{read(step.since)}</span></span></li>)}
              </ul>
            </div>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Helps>{read(EXAMPLE_INTRO)}</Helps>
      <ClientActions actions={[
        { title: say('Write a note'), detail: say('Only you can see this.'), onClick: () => onOpen('clinical') },
        { title: say('Edit the plan'), detail: say('Goals and small steps'), onClick: () => onOpen('plan') },
        { title: say('Share something'), detail: say('A practice, a read or a check-up'), onClick: () => onOpen('shared') },
      ]} />
      <BriefCard name={name} brief={null} example={brief} onOpen={() => onOpen('brief')} />
      <TileGrid onOpen={onOpen} tiles={[
        { id: 'shared', label: t('workspace.tabs.sharedShort', 'Shared'), detail: t('workspace.newCount', { count: 3, defaultValue: '{{count}} new' }), words: read(EXAMPLE_ENTRIES[0].title) },
        { id: 'topics', label: say('Topics'), detail: say('Waiting: {{number}}', { number: waiting }), words: read(EXAMPLE_TOPICS[0].text) },
        { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), detail: say('Last: {{date}}', { date: noteDay(EXAMPLE_NOTES[0].daysAgo) }), own: say('You agreed: {{steps}}', { steps: read(EXAMPLE_NOTES[0].parts[1].lines[0]) }) },
        { id: 'plan', label: t('workspace.tabs.planShort', 'Plan'), detail: say('Updated: {{date}}', { date: noteDay(EXAMPLE_NOTES[0].daysAgo) }), own: say('Goal: {{goal}}', { goal: read(EXAMPLE_PLAN.goals[0].text) }) },
      ]} />
    </div>
  );
}
