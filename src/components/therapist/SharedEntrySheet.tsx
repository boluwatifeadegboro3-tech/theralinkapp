import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from '@/lib/dateFormat';
import { toolRouteInfo } from '@/lib/toolRoutes';
import type { SharedEntryRow } from '@/lib/sharedEntries';
import { sharedEntryGroup } from '@/lib/sharedEntries';
import {
  entryFields,
  moodAfter,
  type SharedCaptureDetail,
  type SharedCheckInDetail,
  type SharedEntryDetail,
  type SharedToolDetail,
} from '@/lib/sharedEntryDetail';

/**
 * One shared entry in full. Check-ins show the whole conversation, the
 * client's words, feeling words, body areas, the steps suggested and whether they helped —
 * never mood, stress, sleep or energy numbers (the server never returns them).
 */
export function SharedEntrySheet({
  clientId,
  clientName,
  row,
  onOpenChange,
}: {
  clientId: string;
  clientName: string;
  row: SharedEntryRow | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation(['therapist', 'dashboard', 'tools', 'moments']);

  const group = row ? sharedEntryGroup(row) : null;
  const typeLabel =
    group === 'checkins'
      ? t('sharedEntries.typeCheckin', 'Check-in')
      : row?.kind === 'capture' || row?.tool_type === 'journal'
        ? t('sharedEntries.typeCapture', 'Writing')
        : group === 'writing'
          ? t('sharedEntries.typeMoment', 'Moment')
          : t('sharedEntries.typePractice', 'Practice');
  const title =
    row?.kind === 'tool'
      ? toolRouteInfo(t, row.tool_type).label
      : row?.kind === 'check_in' && group === 'checkins'
        ? t('sharedEntryDetail.checkinTitle', "{{name}}'s check-in", { name: clientName })
        : t('sharedEntryDetail.writingTitle', 'Something {{name}} wrote', { name: clientName });

  return (
    <Sheet open={!!row} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto bg-background p-0 sm:max-w-lg">
        <SheetHeader className="space-y-1 border-b border-border/60 px-5 pb-4 pt-6 text-left">
          <SheetDescription className="text-[11.5px] uppercase tracking-[0.06em] text-muted-foreground">
            {row ? `${typeLabel} · ${format(new Date(row.created_at), 'EEE d MMM, HH:mm')}` : ''}
          </SheetDescription>
          <SheetTitle className="font-display text-[24px] font-normal leading-tight text-foreground">{title}</SheetTitle>
          {row?.before_connection && (
            <p className="text-[12.5px] text-muted-foreground">
              {t('sharedEntryDetail.beforeConnecting', 'From before you connected. {{name}} chose to share it.', { name: clientName })}
            </p>
          )}
        </SheetHeader>

        <div className="space-y-6 px-5 py-5">
          {row && <SharedEntryDetailBody key={`${row.kind}-${row.id}`} clientId={clientId} clientName={clientName} row={row} />}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SharedEntryDetailBody({ clientId, clientName, row }: { clientId: string; clientName: string; row: SharedEntryRow }) {
  const { t } = useTranslation('therapist');
  const [detail, setDetail] = useState<SharedEntryDetail | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  useEffect(() => {
    let active = true;
    supabase
      .rpc('get_client_shared_entry_for_therapist' as never, {
        p_client_id: clientId,
        p_kind: row.kind,
        p_entry_id: row.id,
      } as never)
      .then(({ data, error }) => {
        if (!active) return;
        if (error) return setState('error');
        if (!data) return setState('missing');
        setDetail(data as unknown as SharedEntryDetail);
        setState('ready');
      });
    return () => { active = false; };
  }, [clientId, row]);

  return (
    <>
      {state === 'loading' && (
        <div className="space-y-3" aria-hidden="true">
          <Skeleton className="h-16 w-4/5 rounded-[16px]" />
          <Skeleton className="ml-auto h-16 w-4/5 rounded-[16px]" />
          <Skeleton className="h-16 w-4/5 rounded-[16px]" />
        </div>
      )}
      {state === 'error' && (
        <p role="alert" className="text-sm text-muted-foreground">
          {t('sharedEntryDetail.error', "We couldn't open this. Please try again later.")}
        </p>
      )}
      {state === 'missing' && (
        <p className="text-sm text-muted-foreground">
          {t('sharedEntryDetail.missing', '{{name}} is no longer sharing this.', { name: clientName })}
        </p>
      )}
      {state === 'ready' && detail?.kind === 'check_in' && <CheckInDetail d={detail} name={clientName} />}
      {state === 'ready' && detail?.kind === 'tool' && <ToolDetail d={detail} />}
      {state === 'ready' && detail?.kind === 'capture' && <CaptureDetail d={detail} />}
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-[12px] font-semibold uppercase tracking-[0.07em] text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Chips({ items, label }: { items: string[]; label: string }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label={label}>
      {items.map((x) => (
        <li key={x} className="rounded-full bg-muted px-3 py-1 text-[13px] text-foreground/85">{x}</li>
      ))}
    </ul>
  );
}

const clean = (s: string | null | undefined) => (typeof s === 'string' && s.trim() ? s.trim() : null);

function CheckInDetail({ d, name }: { d: SharedCheckInDetail; name: string }) {
  const { t } = useTranslation(['therapist', 'dashboard']);
  const turns: { q: string | null; a: string | null }[] = [];
  if (clean(d.opening_answer)) turns.push({ q: clean(d.opening_question), a: clean(d.opening_answer) });
  for (const turn of d.turns ?? []) {
    const q = clean(turn?.question);
    const a = clean(turn?.answer);
    if (!q && !a) continue;
    if (turns.some((x) => x.q === q && x.a === a)) continue;
    turns.push({ q, a });
  }
  const ownWords = [d.one_sentence, d.prompt_response, d.trigger_text, d.free_text]
    .map(clean)
    .filter((x, i, arr): x is string => !!x && arr.indexOf(x) === i && !turns.some((tn) => tn.a === x));
  const feelings = [...(d.feeling_words ?? []), ...(clean(d.own_word) ? [d.own_word as string] : [])].filter(Boolean);
  const body = (d.body_zones ?? []).filter(Boolean).map((z) => z.replace(/[_-]+/g, ' '));
  const plan = (d.plan ?? []).filter((s) => clean(s?.title));
  const reply = clean(d.reflection);
  const nothing = !reply && !turns.length && !ownWords.length && !feelings.length && !body.length && !plan.length && !clean(d.carrying);

  return (
    <>
      {(turns.length > 0 || reply) && (
        <Section title={t('sharedEntryDetail.conversation', 'The conversation')}>
          <ol className="space-y-3">
            {turns.map((tn, i) => (
              <li key={i} className="space-y-2">
                {tn.q && (
                  <div className="max-w-[88%] rounded-[16px] rounded-tl-[6px] bg-sage-pale px-3.5 py-2.5">
                    <p className="text-[11px] font-semibold text-forest">Thera</p>
                    <p className="text-[14px] leading-relaxed text-foreground">{tn.q}</p>
                  </div>
                )}
                {tn.a && (
                  <div className="ml-auto max-w-[88%] rounded-[16px] rounded-tr-[6px] border border-card-border bg-card px-3.5 py-2.5">
                    <p className="text-[11px] font-semibold text-muted-foreground">{name}</p>
                    <p className="whitespace-pre-line break-words text-[14px] leading-relaxed text-foreground">{tn.a}</p>
                  </div>
                )}
              </li>
            ))}
            {reply && (
              <li>
                <div className="max-w-[88%] rounded-[16px] rounded-tl-[6px] bg-sage-pale px-3.5 py-2.5">
                  <p className="text-[11px] font-semibold text-forest">Thera</p>
                  <p className="whitespace-pre-line text-[14px] leading-relaxed text-foreground">{reply}</p>
                </div>
              </li>
            )}
          </ol>
        </Section>
      )}
      {ownWords.length > 0 && (
        <Section title={t('sharedEntryDetail.inTheirWords', 'In their words')}>
          {ownWords.map((w) => (
            <p key={w} className="whitespace-pre-line break-words rounded-[16px] border border-card-border bg-card px-4 py-3 text-[14px] leading-relaxed text-foreground">
              “{w}”
            </p>
          ))}
        </Section>
      )}
      {clean(d.carrying) && (
        <Section title={t('sharedEntryDetail.carrying', 'Carrying')}>
          <p className="text-[14px] text-foreground">{(d.carrying as string).replace(/[_-]+/g, ' ')}</p>
        </Section>
      )}
      {feelings.length > 0 && (
        <Section title={t('sharedEntries.feelingWords', 'Feeling words')}>
          <Chips items={feelings} label={t('sharedEntries.feelingWords', 'Feeling words')} />
        </Section>
      )}
      {body.length > 0 && (
        <Section title={t('sharedEntryDetail.body', 'Where they felt it')}>
          <Chips items={body} label={t('sharedEntryDetail.body', 'Where they felt it')} />
        </Section>
      )}
      {plan.length > 0 && (
        <Section title={t('dashboard:journalEntryPage.whatWasSuggested', 'What was suggested')}>
          <ol className="space-y-2">
            {plan.map((s, i) => (
              <li key={i} className="flex gap-3 rounded-[16px] border border-card-border bg-card px-4 py-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[12px] font-semibold text-forest" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-foreground">{s.title}</p>
                  {clean(s.detail) && <p className="mt-0.5 text-[13.5px] leading-relaxed text-foreground/80">{s.detail}</p>}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}
      {clean(d.helped) && (
        <Section title={t('sharedEntryDetail.helped', 'Did it help?')}>
          <p className="text-[14px] text-foreground">
            {t(`sharedEntryDetail.helpedAnswer.${d.helped}`, {
              defaultValue: t(`dashboard:checkinCard.momentHelped.${d.helped}`, { defaultValue: d.helped as string }),
            })}
          </p>
        </Section>
      )}
      {nothing && <p className="text-sm text-muted-foreground">{t('sharedEntries.checkinNoWords', 'Checked in without a note.')}</p>}
    </>
  );
}

function ToolDetail({ d }: { d: SharedToolDetail }) {
  const { t } = useTranslation(['therapist', 'dashboard']);
  const fields = entryFields(d.entry_data);
  const after = moodAfter(d.entry_data);
  const afterText = after
    ? t(`dashboard:savedWork.preview.mood${after.charAt(0).toUpperCase()}${after.slice(1)}`)
    : null;
  return (
    <>
      {fields.length > 0 ? (
        <dl className="divide-y divide-border/60 overflow-hidden rounded-[18px] border border-card-border bg-card">
          {fields.map((f, i) => (
            <div key={`${f.label}-${i}`} className="px-4 py-3.5">
              {f.label && <dt className="text-[12px] font-semibold text-muted-foreground">{f.label}</dt>}
              <dd className="mt-0.5 whitespace-pre-line break-words text-[14.5px] leading-relaxed text-foreground">{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm text-muted-foreground">{t('sharedEntryDetail.noWriting', 'Done without any writing.')}</p>
      )}
      {afterText && (
        <Section title={t('sharedEntryDetail.afterwards', 'Afterwards')}>
          <p className="text-[14px] text-foreground">{afterText}</p>
        </Section>
      )}
    </>
  );
}

function CaptureDetail({ d }: { d: SharedCaptureDetail }) {
  const { t } = useTranslation('therapist');
  const words = clean(d.text) || clean(d.audio_transcript);
  return words ? (
    <p className="whitespace-pre-line break-words rounded-[18px] border border-card-border bg-card px-4 py-4 text-[15px] leading-relaxed text-foreground">{words}</p>
  ) : (
    <p className="text-sm text-muted-foreground">{t('sharedEntryDetail.noWriting', 'Done without any writing.')}</p>
  );
}
