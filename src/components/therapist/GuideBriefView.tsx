import { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { sharedEntryGroup, type SharedEntryRow } from '@/lib/sharedEntries';
import { useSharingPending } from '@/hooks/useSharingPending';
import type { GuideBrief } from '@/lib/sessionBrief';
import { SharedEntryDetailBody } from './SharedEntrySheet';
import { OpenRow, PartTabs, RowGroup, rowNote, rowTitle } from './PartTabs';

/**
 * The brief as Thera's hand-over before a session. A few sentences and the
 * safety line are always on top; the rest is in three places: what to talk
 * about, how their week went, and last time. Each line opens to all of it.
 * It never shows numbers about the client.
 */

// Brings every exercise's words with it, so it is fetched only when one is suggested.
const SendExercise = lazyWithRetry(() => import('./SendExercise'));

/** The one-word tags the brief is written with, shown in the therapist's language. */
const TAG_WORDS: Record<string, string> = {
  done: 'Done', partly: 'Partly', 'not yet': 'Not yet', 'no word': 'No word', new: 'New', harder: 'Harder', easier: 'Easier',
};

const STATUS_STYLE: Record<string, string> = {
  done: 'bg-forest text-forest-foreground',
  partly: 'bg-amber-100 text-amber-900',
  'not yet': 'border border-card-border bg-card text-muted-foreground',
  'no word': 'border border-card-border bg-card text-muted-foreground',
};

const CHANGE_STYLE: Record<string, string> = { new: 'text-forest', harder: 'text-amber-800', easier: 'text-sage' };

/** Check-ins shared since roughly the last three weeks, each opening to the whole conversation. */
function BriefCheckIns({ clientId, clientName }: { clientId: string; clientName: string }) {
  const { t } = useTranslation('therapist');
  const [rows, setRows] = useState<SharedEntryRow[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    supabase.rpc('get_client_shared_entries_for_therapist' as never, { p_client_id: clientId, p_before: null, p_limit: 40 } as never)
      .then(({ data, error }) => {
        if (!live) return;
        if (error) { setFailed(true); return; }
        const since = Date.now() - 21 * 86_400_000;
        setRows(((data as SharedEntryRow[] | null) ?? []).filter((r) => sharedEntryGroup(r) === 'checkins' && new Date(r.created_at).getTime() >= since).slice(0, 10));
      });
    return () => { live = false; };
  }, [clientId]);

  if (!failed && rows === null) return null;
  const note = 'px-5 py-4 text-[15px] text-muted-foreground sm:px-6';
  return (
    <RowGroup level={4} title={t('guideBrief.checkIns', 'Their check-ins')}>
      {failed ? <li role="alert" className={note}>{t('guideBrief.checkInsFailed', "We couldn't load their check-ins. Please try again later.")}</li>
        : rows!.length === 0 ? <li className={note}>{t('guideBrief.noCheckIns', 'No check-ins shared in the last few weeks.')}</li>
        : rows!.map((row) => {
          const first = row.reflection_text?.trim();
          return (
            <OpenRow
              key={`${row.kind}:${row.id}`}
              closed={() => (
                <>
                  <span className="block text-[15.5px] font-semibold text-foreground">{format(new Date(row.created_at), 'EEE d MMM')}</span>{' '}
                  <span className="mt-0.5 block truncate text-[15px] text-muted-foreground">
                    {first ? `“${first}”` : (row.feeling_tags ?? []).slice(0, 3).join(', ') || t('guideBrief.noWords', 'Checked in without a note')}
                  </span>
                </>
              )}
              open={<SharedEntryDetailBody clientId={clientId} clientName={clientName} row={row} />}
            />
          );
        })}
    </RowGroup>
  );
}

/** Longer than this, a day shows its first lines and opens to the rest. */
const LONG_DAY = 150;

export function GuideBriefView({ brief, clientId, clientName, sendTo, safety, children }: {
  brief: GuideBrief; clientId?: string | null; clientName: string;
  /** Who a suggested exercise would be sent to. */ sendTo?: { therapistId: string; clientId: string; name: string };
  /** What is known about open safety flags, read live and never by AI. */ safety?: React.ReactNode;
  /** What the therapist can do from here. */ children?: React.ReactNode;
}) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const [place, setPlace] = useState<'talk' | 'week' | 'last'>('talk');
  const sharingPending = useSharingPending(clientId ?? null);
  const empty = !brief.since && !brief.points.length && !brief.fromLast.length && !brief.helped.length;
  const line = 'px-5 py-4 sm:px-6';
  const nothing = (words: string) => <p className="rounded-[22px] border border-card-border bg-card px-5 py-5 text-[16px] text-muted-foreground">{words}</p>;

  return (
    <div className="space-y-4">
      {empty && sharingPending && (
        <p className="rounded-[18px] bg-sage-pale px-5 py-4 text-[15px] text-forest">
          {t('guideBrief.sharingPending', '{{name}} hasn\'t chosen what to share with you yet, so there is little to go on.', { name: clientName })}
        </p>
      )}

      <section aria-labelledby="gb-short" className="on-photo rounded-[26px] bg-[#1f4636] px-6 py-5 text-white sm:px-7 sm:py-6">
        <h4 id="gb-short" className="font-sans text-[15px] font-semibold text-white/90">{brief.short ? say('In short') : say('How their time has been')}</h4>
        <p className="mt-2 break-words font-display text-[20px] leading-[1.55] text-white">
          {brief.short || brief.since || t('guideBrief.nothingSince', 'Nothing shared since you last met.')}
        </p>
      </section>

      {safety && <section aria-label={say('Safety')}>{safety}</section>}

      <PartTabs label={t('sessionPrep.titleBeforeSession', 'Before the session')} value={place} onChange={(id) => setPlace(id)}
        tabs={[{ id: 'talk', label: say('To talk about') }, { id: 'week', label: say('Their week') }, { id: 'last', label: say('Last time') }]} />

      <div hidden={place !== 'talk'} className="space-y-6 pt-2">
        {brief.points.length > 0 && (
          <RowGroup level={4} title={say('Start with these')}>
            {brief.points.map((p, i) => (
              <OpenRow
                key={i}
                startOpen={i === 0}
                closed={(open) => (
                  <>
                    <span className={rowTitle}>{p.title}</span>{' '}
                    {!open && p.why && <span className={`${rowNote} line-clamp-2`}>{p.why}</span>}
                  </>
                )}
                open={(
                  <div className="space-y-4">
                    {p.why && <p className="text-[16.5px] leading-relaxed text-foreground">{p.why}</p>}
                    {p.said.map((q, j) => (
                      <figure key={j} className="border-l-[3px] border-sage/50 pl-4">
                        <blockquote className="font-display text-[17.5px] italic leading-relaxed text-forest">“{q.text}”</blockquote>
                        {q.source && <figcaption className="mt-1 text-[14px] text-muted-foreground">{q.source}</figcaption>}
                      </figure>
                    ))}
                    {p.ask.length > 0 && (
                      <div className="rounded-[16px] bg-[#f1dccd] px-5 py-4 text-[#2b1a11]">
                        <p className="mb-1.5 text-[15px] font-semibold text-[#7a3a1e]">{t('guideBrief.youCouldAsk', 'You could ask')}</p>
                        <ul className="space-y-1.5">
                          {p.ask.map((q, j) => <li key={j} className="font-display text-[18px] leading-relaxed text-[#2b1a11]">“{q}”</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              />
            ))}
          </RowGroup>
        )}
        {!!brief.theirs?.length && (
          <RowGroup level={4} title={say('{{name}} wants to talk about', { name: clientName })}>
            {brief.theirs.map((x, i) => (x.about ? (
              <OpenRow
                key={i}
                closed={() => <><span className={rowTitle}>{x.title}</span>{' '}{x.source && <span className={rowNote}>{x.source}</span>}</>}
                open={<p className="text-[16.5px] leading-relaxed text-foreground">{x.about}</p>}
              />
            ) : <li key={i} className={line}><span className={rowTitle}>{x.title}</span>{x.source && <span className={rowNote}>{x.source}</span>}</li>))}
          </RowGroup>
        )}
        {!!brief.focus?.length && (
          <RowGroup level={4} title={say('Theralink suggests')}>
            {brief.focus.map((x, i) => (
              <OpenRow
                key={i}
                closed={(open) => <><span className={rowTitle}>{x.title}</span>{' '}{!open && x.why && <span className={`${rowNote} line-clamp-2`}>{x.why}</span>}</>}
                open={(
                  <>
                    {x.why && <p className="text-[16.5px] leading-relaxed text-foreground">{x.why}</p>}
                    {x.send && <Suspense fallback={null}><SendExercise id={x.send} to={sendTo} /></Suspense>}
                  </>
                )}
              />
            ))}
          </RowGroup>
        )}
        {!brief.points.length && !brief.theirs?.length && !brief.focus?.length && nothing(t('guideBrief.nothingSince', 'Nothing shared since you last met.'))}
      </div>

      <div hidden={place !== 'week'} className="space-y-6 pt-2">
        {brief.short && brief.since && (
          <RowGroup level={4} title={say('How their time has been')}>
            <li className={`${line} text-[16.5px] leading-relaxed text-foreground`}>{brief.since}</li>
          </RowGroup>
        )}
        {!!brief.days?.length && (
          <RowGroup level={4} title={say('Day by day')}>
            {brief.days.map((d, i) => {
              const words = (open: boolean) => (
                <span className="flex flex-col gap-x-4 gap-y-0.5 sm:flex-row">
                  <span className="text-[15.5px] font-semibold text-forest dark:text-foreground sm:w-[104px] sm:shrink-0">{d.day}</span>{' '}
                  <span className="min-w-0">
                    <span className={`break-words text-[16.5px] leading-relaxed text-foreground ${open ? 'block' : 'line-clamp-2'}`}>{d.text}</span>
                    {d.felt && <span className="mt-0.5 block text-[15px] text-muted-foreground">{d.felt}</span>}
                  </span>
                </span>
              );
              return d.text.length > LONG_DAY ? <DayRow key={i} words={words} /> : <li key={i} className={line}>{words(true)}</li>;
            })}
          </RowGroup>
        )}
        {brief.helped.length > 0 && (
          <RowGroup level={4} title={say('What {{name}} said helped', { name: clientName })}>
            {brief.helped.map((h, i) => (
              <li key={i} className={line}>
                <span className="block text-[16.5px] font-semibold text-foreground">{h.what}</span>
                {h.said && <span className="mt-0.5 block text-[16px] leading-relaxed text-foreground">{h.said}</span>}
                {h.source && <span className="mt-0.5 block text-[14px] text-muted-foreground">{h.source}</span>}
              </li>
            ))}
          </RowGroup>
        )}
        {clientId && <BriefCheckIns clientId={clientId} clientName={clientName} />}
        {!brief.since && !brief.days?.length && !brief.helped.length && !clientId && nothing(t('guideBrief.nothingSince', 'Nothing shared since you last met.'))}
      </div>

      <div hidden={place !== 'last'} className="space-y-6 pt-2">
        {brief.fromLast.length > 0 ? (
          <RowGroup level={4} title={say('What you agreed')}>
            {brief.fromLast.map((x, i) => (
              <li key={i} className={`flex flex-col gap-x-4 gap-y-2 sm:flex-row ${line}`}>
                {x.status && (
                  <span className="shrink-0 sm:w-[92px]"><span className={`inline-block rounded-full px-3 py-1 text-[14px] font-semibold ${STATUS_STYLE[x.status.toLowerCase()] ?? 'bg-sage-pale text-forest'}`}>{say(TAG_WORDS[x.status.toLowerCase()] ?? x.status)}</span></span>
                )}
                <span className="min-w-0">
                  <span className="block text-[16.5px] font-semibold text-foreground">{x.agreed}</span>
                  {x.since && <span className="mt-0.5 block text-[16px] leading-relaxed text-foreground">{x.since}</span>}
                </span>
              </li>
            ))}
          </RowGroup>
        ) : nothing(say('Nothing was written down as agreed last time.'))}
        {brief.changed.length > 0 && (
          <RowGroup level={4} title={t('guideBrief.changed', "What's changed")}>
            {brief.changed.map((c, i) => (
              <li key={i} className={`flex flex-col gap-x-4 gap-y-0.5 sm:flex-row ${line}`}>
                {c.tag && <span className={`text-[16px] font-semibold sm:w-[92px] sm:shrink-0 ${CHANGE_STYLE[c.tag.toLowerCase()] ?? 'text-forest'}`}>{say(TAG_WORDS[c.tag.toLowerCase()] ?? c.tag)}</span>}
                <span className="min-w-0 text-[16px] leading-relaxed text-foreground">{c.text}</span>
              </li>
            ))}
          </RowGroup>
        )}
      </div>

      <div className="pt-3 empty:hidden">{children}</div>

      <p className="px-1 text-[14px] leading-relaxed text-muted-foreground">
        {brief.recordOnly
          ? t('guideBrief.recordOnly', 'Written straight from what {{name}} chose to share and your notes.', { name: clientName })
          : t('guideBrief.footer', 'Put together by Thera from what {{name}} chose to share and your notes. Check it against your own judgement.', { name: clientName })}
      </p>
    </div>
  );
}

/** A long day: its first lines, then all of it. */
function DayRow({ words }: { words: (open: boolean) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3.5 px-5 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6">
        <span className="min-w-0 flex-1">{words(open)}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
    </li>
  );
}
