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

/**
 * The brief as Thera's hand-over before a session: how the time went, what to
 * talk about (each with why and what to ask), what the client wants to talk
 * about, where Theralink suggests focusing, how what was agreed went, what
 * they said helped, what has changed, and safety. It never shows numbers
 * about the client.
 */

// Brings every exercise's words with it, so it is fetched only when one is suggested.
const SendExercise = lazyWithRetry(() => import('./SendExercise'));

const card = 'rounded-[22px] border border-card-border bg-card p-5 sm:p-6';

function Part({ id, title, hint, children }: { id: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-3.5">
      <div className="px-1">
        <h4 id={id} className="font-display text-[26px] leading-tight text-foreground">{title}</h4>
        {hint && <p className="mt-1 text-[15px] text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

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

/** Check-ins shared since roughly the last fortnight, each opening to the whole conversation. */
function BriefCheckIns({ clientId, clientName }: { clientId: string; clientName: string }) {
  const { t } = useTranslation('therapist');
  const [rows, setRows] = useState<SharedEntryRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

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

  if (failed) return <p role="alert" className={`${card} text-[14px] text-muted-foreground`}>{t('guideBrief.checkInsFailed', "We couldn't load their check-ins. Please try again later.")}</p>;
  if (rows === null) return null;
  if (!rows.length) return <p className={`${card} text-[14px] text-muted-foreground`}>{t('guideBrief.noCheckIns', 'No check-ins shared in the last few weeks.')}</p>;
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => {
        const key = `${row.kind}:${row.id}`;
        const expanded = open === key;
        const first = row.reflection_text?.trim();
        return (
          <li key={key} className="overflow-hidden rounded-[18px] border border-card-border bg-card">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : key)}
              className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-foreground">{format(new Date(row.created_at), 'EEE d MMM')}</span>
                <span className="mt-0.5 block truncate text-[13.5px] text-muted-foreground">
                  {first ? `“${first}”` : (row.feeling_tags ?? []).slice(0, 3).join(', ') || t('guideBrief.noWords', 'Checked in without a note')}
                </span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {expanded && (
              <div className="border-t border-border/50 px-5 pb-5 pt-4">
                <SharedEntryDetailBody clientId={clientId} clientName={clientName} row={row} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function GuideBriefView({ brief, clientId, clientName, sendTo, safety, children }: {
  brief: GuideBrief; clientId?: string | null; clientName: string;
  /** Who a suggested exercise would be sent to. */ sendTo?: { therapistId: string; clientId: string; name: string };
  /** What is known about open safety flags, read live and never by AI. */ safety?: React.ReactNode;
  /** What the therapist can do from here. */ children?: React.ReactNode;
}) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const sharingPending = useSharingPending(clientId ?? null);
  const empty = !brief.since && !brief.points.length && !brief.fromLast.length && !brief.helped.length;

  return (
    <div className="space-y-10">
      {empty && sharingPending && (
        <p className="rounded-[18px] bg-sage-pale px-5 py-4 text-[15px] text-forest">
          {t('guideBrief.sharingPending', '{{name}} hasn\'t chosen what to share with you yet, so there is little to go on.', { name: clientName })}
        </p>
      )}

      <section aria-labelledby="gb-since" className="on-photo rounded-[26px] bg-[#1f4636] px-6 py-6 text-white sm:px-8 sm:py-7">
        <h4 id="gb-since" className="font-sans text-[15px] font-semibold text-white/90">{say('How their time has been')}</h4>
        <p className="mt-2.5 break-words font-display text-[20px] leading-[1.6] text-white">
          {brief.since || t('guideBrief.nothingSince', 'Nothing shared since you last met.')}
        </p>
      </section>

      {!!brief.days?.length && (
        <Part id="gb-days" title={say('Day by day')} hint={say('What {{name}} shared, in order.', { name: clientName })}>
          <ol className="space-y-2.5">
            {brief.days.map((d, i) => (
              <li key={i} className="flex flex-col gap-x-5 gap-y-1 rounded-[18px] bg-sage-pale px-5 py-4 sm:flex-row">
                <h5 className="font-sans text-[16px] font-semibold text-forest sm:w-[104px] sm:shrink-0">{d.day}</h5>
                <div className="min-w-0">
                  <p className="break-words text-[16.5px] leading-relaxed text-foreground">{d.text}</p>
                  {d.felt && <p className="mt-1 text-[15px] text-muted-foreground">{d.felt}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Part>
      )}

      {brief.points.length > 0 && (
        <Part id="gb-points" title={say('What to talk about')} hint={say('Most important first.')}>
          <ol className="space-y-3.5">
            {brief.points.map((p, i) => (
              <li key={i} className={card}>
                <h5 className="font-display text-[22px] font-normal leading-snug text-foreground">{p.title}</h5>
                {p.why && <p className="mt-2.5 text-[16.5px] leading-relaxed text-foreground">{p.why}</p>}
                {p.said.length > 0 && (
                  <div className="mt-4 space-y-3">
                    {p.said.map((q, j) => (
                      <figure key={j} className="border-l-[3px] border-sage/50 pl-4">
                        <blockquote className="font-display text-[17.5px] italic leading-relaxed text-forest">“{q.text}”</blockquote>
                        {q.source && <figcaption className="mt-1 text-[14px] text-muted-foreground">{q.source}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
                {p.ask.length > 0 && (
                  <div className="mt-5 rounded-[16px] bg-[#f1dccd] px-5 py-4 text-[#2b1a11]">
                    <p className="mb-1.5 text-[15px] font-semibold text-[#7a3a1e]">{t('guideBrief.youCouldAsk', 'You could ask')}</p>
                    <ul className="space-y-1.5">
                      {p.ask.map((q, j) => <li key={j} className="font-display text-[18px] leading-relaxed text-[#2b1a11]">“{q}”</li>)}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Part>
      )}

      {!!brief.theirs?.length && (
        <Part id="gb-theirs" title={say('What {{name}} wants to talk about', { name: clientName })} hint={say('Added by {{name}}, or something they keep coming back to.', { name: clientName })}>
          <ul className="space-y-3">
            {brief.theirs.map((x, i) => (
              <li key={i} className={card}>
                <h5 className="font-display text-[21px] font-normal leading-snug text-foreground">{x.title}</h5>
                {x.about && <p className="mt-2 text-[16.5px] leading-relaxed text-foreground">{x.about}</p>}
                {x.source && <p className="mt-2 text-[14px] text-muted-foreground">{x.source}</p>}
              </li>
            ))}
          </ul>
        </Part>
      )}

      {!!brief.focus?.length && (
        <Part id="gb-focus" title={say('Where Theralink suggests you focus')} hint={say('Ideas from what {{name}} shared and your plan. You decide.', { name: clientName })}>
          <ul className="space-y-3">
            {brief.focus.map((x, i) => (
              <li key={i} className={card}>
                <h5 className="font-display text-[21px] font-normal leading-snug text-foreground">{x.title}</h5>
                {x.why && <p className="mt-2 text-[16.5px] leading-relaxed text-foreground">{x.why}</p>}
                {x.send && <Suspense fallback={null}><SendExercise id={x.send} to={sendTo} /></Suspense>}
              </li>
            ))}
          </ul>
        </Part>
      )}

      {brief.fromLast.length > 0 && (
        <Part id="gb-last" title={t('guideBrief.fromLast', 'From last session')} hint={say('What you agreed, and what happened.')}>
          <ul className={`${card} divide-y divide-border/60 py-1 sm:py-1`}>
            {brief.fromLast.map((x, i) => (
              <li key={i} className="flex flex-col gap-x-4 gap-y-2 py-4 sm:flex-row">
                {x.status && (
                  <span className="shrink-0 sm:w-[84px]"><span className={`inline-block rounded-full px-3 py-1 text-[14px] font-semibold ${STATUS_STYLE[x.status.toLowerCase()] ?? 'bg-sage-pale text-forest'}`}>{say(TAG_WORDS[x.status.toLowerCase()] ?? x.status)}</span></span>
                )}
                <span className="min-w-0">
                  <span className="block text-[16.5px] font-semibold text-foreground">{x.agreed}</span>
                  {x.since && <span className="mt-1 block text-[16px] leading-relaxed text-foreground">{x.since}</span>}
                </span>
              </li>
            ))}
          </ul>
        </Part>
      )}

      {brief.helped.length > 0 && (
        <Part id="gb-helped" title={say('What helped')} hint={say('Only what {{name}} said helped.', { name: clientName })}>
          <ul className={`${card} divide-y divide-border/60 py-1 sm:py-1`}>
            {brief.helped.map((h, i) => (
              <li key={i} className="py-4">
                <span className="block text-[16.5px] font-semibold text-foreground">{h.what}</span>
                {h.said && <span className="mt-1 block text-[16px] leading-relaxed text-foreground">{h.said}</span>}
                {h.source && <span className="mt-1 block text-[14px] text-muted-foreground">{h.source}</span>}
              </li>
            ))}
          </ul>
        </Part>
      )}

      {brief.changed.length > 0 && (
        <Part id="gb-changed" title={t('guideBrief.changed', "What's changed")} hint={say('Compared with your earlier notes.')}>
          <ul className={`${card} divide-y divide-border/60 py-1 sm:py-1`}>
            {brief.changed.map((c, i) => (
              <li key={i} className="flex flex-col gap-x-4 gap-y-1 py-4 sm:flex-row">
                {c.tag && <p className={`text-[16px] font-semibold sm:w-[84px] sm:shrink-0 ${CHANGE_STYLE[c.tag.toLowerCase()] ?? 'text-forest'}`}>{say(TAG_WORDS[c.tag.toLowerCase()] ?? c.tag)}</p>}
                <p className="min-w-0 text-[16px] leading-relaxed text-foreground">{c.text}</p>
              </li>
            ))}
          </ul>
        </Part>
      )}

      {clientId && (
        <Part id="gb-checkins" title={t('guideBrief.checkIns', 'Their check-ins')} hint={t('guideBrief.checkInsHint', 'Open any one to read the whole conversation.')}>
          <BriefCheckIns clientId={clientId} clientName={clientName} />
        </Part>
      )}

      {safety && <Part id="gb-safety" title={say('Safety')}>{safety}</Part>}

      {children}

      <p className="px-1 text-[14px] leading-relaxed text-muted-foreground">
        {brief.recordOnly
          ? t('guideBrief.recordOnly', 'Written straight from what {{name}} chose to share and your notes.', { name: clientName })
          : t('guideBrief.footer', 'Put together by Thera from what {{name}} chose to share and your notes. Check it against your own judgement.', { name: clientName })}
      </p>
    </div>
  );
}
