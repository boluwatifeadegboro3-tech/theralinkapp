import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { isThisYear } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from '@/lib/dateFormat';
import { toolEntryPreview, toolRouteInfo } from '@/lib/toolRoutes';
import { sharedEntryGroup, type SharedEntryRow } from '@/lib/sharedEntries';
import { useSharingPending } from '@/hooks/useSharingPending';
import { SharedEntryDetailBody } from './SharedEntrySheet';
import { OpenRow, RowGroup, rowNote, rowTitle } from './PartTabs';

/**
 * Shared, day by day: what the client chose to share, newest day first. Check-ins show the
 * client's own words and feeling words only — never mood, stress, sleep or
 * energy numbers. Rows come from get_client_shared_entries_for_therapist, which
 * returns only shared entries for an active connection. Opening an entry shows
 * it in full right in the list; entries shared since the last visit are marked New.
 */

const PAGE = 20;

export function ClientSharedEntries({ clientId, clientName, onSeen, onAddTopic, onWriteNote }: { clientId: string; clientName?: string; /** Puts one entry on the list for the next session; answers whether it was saved. */ onAddTopic?: (text: string) => Promise<boolean>; /** Starts a note from one entry. */ onWriteNote?: (text: string) => void; /** Called once this visit is recorded, so the tab's New count can clear. */ onSeen?: () => void }) {
  const { t } = useTranslation('therapist');
  const sharingPending = useSharingPending(clientId);
  const [rows, setRows] = useState<SharedEntryRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // Entries newer than this were shared since the last visit.
  const [newSince, setNewSince] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase.rpc('mark_client_shared_seen' as never, { p_client_id: clientId } as never).then(({ data, error }) => {
      if (!active || error) return;
      setNewSince((data as string | null) ?? null);
      onSeen?.();
    });
    return () => { active = false; };
    // Record the visit once per person; onSeen identity must not re-mark.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId]);

  const fetchPage = useCallback(
    async (before: string | null) => {
      const { data, error } = await supabase.rpc('get_client_shared_entries_for_therapist' as never, {
        p_client_id: clientId,
        p_before: before,
        p_limit: PAGE,
      } as never);
      if (error) throw error;
      return ((data as SharedEntryRow[] | null) ?? []);
    },
    [clientId],
  );

  useEffect(() => {
    let active = true;
    fetchPage(null)
      .then((page) => {
        if (!active) return;
        setRows(page);
        setHasMore(page.length === PAGE);
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [fetchPage]);

  const loadMore = async () => {
    if (!rows?.length) return;
    setLoadingMore(true);
    try {
      const page = await fetchPage(rows[rows.length - 1].created_at);
      setRows([...rows, ...page]);
      setHasMore(page.length === PAGE);
    } catch {
      setFailed(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const name = clientName || t('sharedEntries.thisPerson', 'This person');
  // One box for each day, in the order the entries come: newest first.
  const days: { key: string; date: Date; rows: SharedEntryRow[] }[] = [];
  for (const row of rows ?? []) {
    const date = new Date(row.created_at);
    const key = format(date, 'yyyy-MM-dd');
    const last = days[days.length - 1];
    if (last?.key === key) last.rows.push(row);
    else days.push({ key, date, rows: [row] });
  }

  return (
    <section aria-label={t('sharedEntries.title', 'Shared with you')} className="space-y-6">
      {failed ? (
        <p role="alert" className="rounded-[18px] border border-card-border bg-card px-4 py-4 text-sm text-muted-foreground">
          {t('sharedEntries.error', "We couldn't load what was shared. Please try again later.")}
        </p>
      ) : rows === null ? (
        <div className="space-y-2" aria-hidden="true">
          <Skeleton className="h-20 w-full rounded-[18px]" />
          <Skeleton className="h-20 w-full rounded-[18px]" />
        </div>
      ) : rows.length === 0 && sharingPending ? (
        <div className="space-y-1 rounded-[18px] border border-card-border bg-card px-4 py-5">
          <p className="text-[15px] font-semibold text-foreground">{t('sharingPending.title', "This client hasn't chosen what to share yet")}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t('sharingPending.body', 'Theralink asks them when they open the app, and nothing appears here until they answer. Sharing is their choice, so it may help to talk about it together.')}</p>
        </div>
      ) : rows.length === 0 ? (
        <p className="rounded-[18px] border border-card-border bg-card px-4 py-5 text-sm text-muted-foreground">
          {t('sharedEntries.empty', '{{name}} has not shared anything yet. New check-ins, writing and practices appear here once they are shared.', { name })}
        </p>
      ) : (
        <>
          {days.map((day) => (
            <RowGroup key={day.key} title={format(day.date, isThisYear(day.date) ? 'EEEE d MMMM' : 'EEEE d MMMM yyyy')}>
              {day.rows.map((r) => (
                <SharedRow
                  key={`${r.kind}-${r.id}`}
                  row={r}
                  isNew={!!newSince && new Date(r.created_at).getTime() > new Date(newSince).getTime()}
                  clientId={clientId}
                  clientName={name}
                  onAddTopic={onAddTopic}
                  onWriteNote={onWriteNote}
                />
              ))}
            </RowGroup>
          ))}

          {hasMore && (
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loadingMore}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[14px] text-[13.5px] font-semibold text-forest hover:bg-muted/60 disabled:opacity-60"
            >
              {t('sharedEntries.showOlder', 'Show older')}
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </>
      )}
    </section>
  );
}

function SharedRow({ row, isNew, clientId, clientName, onAddTopic, onWriteNote }: {
  onAddTopic?: (text: string) => Promise<boolean>; onWriteNote?: (text: string) => void;
  row: SharedEntryRow; isNew: boolean; clientId: string; clientName: string;
}) {
  // Tool names and previews come from the dashboard, tools and moments texts.
  const { t } = useTranslation(['therapist', 'dashboard', 'tools', 'moments']);
  const group = sharedEntryGroup(row);
  const typeLabel =
    group === 'checkins'
      ? t('sharedEntries.typeCheckin', 'Check-in')
      : row.kind === 'capture' || row.tool_type === 'journal'
        ? t('sharedEntries.typeCapture', 'Writing')
        : group === 'writing'
          ? t('sharedEntries.typeMoment', 'Moment')
          : t('sharedEntries.typePractice', 'Practice');
  const title = row.kind === 'tool' ? toolRouteInfo(t, row.tool_type).label : null;
  const body =
    row.kind === 'tool'
      ? toolEntryPreview(t, row.tool_type, row.entry_data)
      : row.reflection_text?.trim() || null;
  const tags = (row.feeling_tags ?? []).filter(Boolean).slice(0, 5);

  const when = `${typeLabel}, ${format(new Date(row.created_at), 'EEEE d MMMM, HH:mm')}`;
  const say = useSay();
  const [topic, setTopic] = useState<'ready' | 'saving' | 'added'>('ready');
  // What they wrote, or the name of what they did, then where it is from.
  const asText = (max: number) => {
    const words = (row.kind === 'tool' ? title ?? body : body)?.replace(/\s+/g, ' ').trim();
    const short = words && words.length > max ? `${words.slice(0, max - 1).trimEnd()}…` : words;
    return [short ? (row.kind === 'tool' ? short : `“${short}”`) : typeLabel, when].join('\n');
  };
  const addTopic = async () => {
    if (!onAddTopic || topic !== 'ready') return;
    setTopic('saving');
    setTopic((await onAddTopic(asText(118))) ? 'added' : 'ready');
  };

  return (
    <OpenRow
      closed={(open) => (
        <>
          <span className="block text-[14.5px] text-muted-foreground">
            {isNew && <span className="font-semibold text-[#7a3a1e] dark:text-[#e8b79d]">{t('sharedEntries.new', 'New')}. </span>}
            {typeLabel}, {format(new Date(row.created_at), 'HH:mm')}
            {row.before_connection && <> · <span>{t('sharedEntries.beforeConnecting', 'Before connecting')}</span></>}
          </span>{' '}
          {title && <span className={`mt-0.5 ${rowTitle}`}>{title}</span>}{' '}
          {body ? (!open && (
            <span className={row.kind === 'tool' ? `${rowNote} line-clamp-2` : `mt-0.5 ${rowTitle} line-clamp-3`}>
              {row.kind === 'tool' ? body : `“${body}”`}
            </span>
          )) : group === 'checkins' && tags.length === 0 ? (
            <span className={rowNote}>{t('sharedEntries.checkinNoWords', 'Checked in without a note.')}</span>
          ) : null}{' '}
          {tags.length > 0 && <span className={rowNote}>{tags.join(', ')}</span>}
        </>
      )}
      open={(
        <div className="space-y-6 border-t border-border/60 pt-5">
          {row.before_connection && (
            <p className="text-[14px] text-muted-foreground">
              {t('sharedEntryDetail.beforeConnecting', 'From before you connected. {{name}} chose to share it.', { name: clientName })}
            </p>
          )}
          <SharedEntryDetailBody clientId={clientId} clientName={clientName} row={row} />
          {(onAddTopic || onWriteNote) && (
            <div className="flex flex-wrap gap-3">
              {onAddTopic && <Button variant="outline" className="h-12 rounded-full px-6" disabled={topic !== 'ready'} onClick={() => void addTopic()}>{topic === 'added' ? say('Added to topics') : say('Add to topics')}</Button>}
              {onWriteNote && <Button variant="outline" className="h-12 rounded-full px-6" onClick={() => onWriteNote(asText(600))}>{say('Write a note on this')}</Button>}
            </div>
          )}
        </div>
      )}
    />
  );
}
