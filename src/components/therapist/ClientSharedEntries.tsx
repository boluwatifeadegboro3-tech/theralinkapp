import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown, Feather, PenLine, Repeat } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from '@/lib/dateFormat';
import { toolEntryPreview, toolRouteInfo } from '@/lib/toolRoutes';
import { sharedEntryGroup, type SharedEntryGroup, type SharedEntryRow } from '@/lib/sharedEntries';
import { useSharingPending } from '@/hooks/useSharingPending';
import { SharedEntryDetailBody } from './SharedEntrySheet';

/**
 * Shared tab: what the client chose to share, newest first. Check-ins show the
 * client's own words and feeling words only — never mood, stress, sleep or
 * energy numbers. Rows come from get_client_shared_entries_for_therapist, which
 * returns only shared entries for an active connection. Opening an entry shows
 * it in full right in the list; entries shared since the last visit are marked New.
 */

type Filter = 'all' | SharedEntryGroup;

const PAGE = 20;

export function ClientSharedEntries({ clientId, clientName, onSeen, onAddTopic, onWriteNote }: { clientId: string; clientName?: string; /** Puts one entry on the list for the next session; answers whether it was saved. */ onAddTopic?: (text: string) => Promise<boolean>; /** Starts a note from one entry. */ onWriteNote?: (text: string) => void; /** Called once this visit is recorded, so the tab's New count can clear. */ onSeen?: () => void }) {
  const { t } = useTranslation('therapist');
  const sharingPending = useSharingPending(clientId);
  const [rows, setRows] = useState<SharedEntryRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<string | null>(null);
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
  const counts = (rows ?? []).reduce<Record<SharedEntryGroup, number>>(
    (acc, r) => { acc[sharedEntryGroup(r)] += 1; return acc; },
    { checkins: 0, writing: 0, practices: 0 },
  );
  const visible = (rows ?? []).filter((r) => filter === 'all' || sharedEntryGroup(r) === filter);
  const filters: { id: Filter; label: string }[] = [
    { id: 'all', label: rows ? t('sharedEntries.filterAllCount', 'All · {{count}}', { count: rows.length }) : t('sharedEntries.filterAll', 'All') },
    { id: 'checkins', label: t('sharedEntries.filterCheckins', 'Check-ins') },
    { id: 'writing', label: t('sharedEntries.filterWriting', 'Writing') },
    { id: 'practices', label: t('sharedEntries.filterPractices', 'Practices') },
  ];

  return (
    <section aria-labelledby="shared-entries-title" className="space-y-3">
      <div className="px-1">
        <h2 id="shared-entries-title" className="font-display text-[26px] leading-tight text-foreground">
          {t('sharedEntries.title', 'Shared with you')}
        </h2>
        <p className="mt-1 text-[13.5px] text-muted-foreground">
          {t('sharedEntries.subtitle', 'What {{name}} chose to share. Newest first.', { name })}
        </p>
      </div>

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
          <div role="group" aria-label={t('sharedEntries.filterAria', 'Show')} className="flex gap-2 overflow-x-auto pb-1">
            {filters.map((f) => {
              const disabled = f.id !== 'all' && counts[f.id] === 0;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  disabled={disabled}
                  onClick={() => setFilter(f.id)}
                  className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[13.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 ${
                    filter === f.id ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {visible.length === 0 ? (
            <p className="px-1 text-sm text-muted-foreground">{t('sharedEntries.noneOfType', 'Nothing of this kind yet.')}</p>
          ) : (
            <ul className="space-y-3">
              {visible.map((r) => {
                const key = `${r.kind}-${r.id}`;
                return (
                  <SharedRow
                    key={key}
                    row={r}
                    isNew={!!newSince && new Date(r.created_at).getTime() > new Date(newSince).getTime()}
                    expanded={open === key}
                    onToggle={() => setOpen(open === key ? null : key)}
                    clientId={clientId}
                    clientName={name}
                    onAddTopic={onAddTopic}
                    onWriteNote={onWriteNote}
                  />
                );
              })}
            </ul>
          )}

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

function SharedRow({ row, isNew, expanded, onToggle, clientId, clientName, onAddTopic, onWriteNote }: {
  onAddTopic?: (text: string) => Promise<boolean>; onWriteNote?: (text: string) => void;
  row: SharedEntryRow; isNew: boolean; expanded: boolean; onToggle: () => void; clientId: string; clientName: string;
}) {
  // Tool names and previews come from the dashboard, tools and moments texts.
  const { t } = useTranslation(['therapist', 'dashboard', 'tools', 'moments']);
  const group = sharedEntryGroup(row);
  const Icon = group === 'checkins' ? Check : row.kind === 'capture' ? Feather : group === 'writing' ? PenLine : Repeat;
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
    <li className="overflow-hidden rounded-[22px] border border-card-border bg-card">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full gap-3.5 px-5 py-5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
      <span className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest sm:flex" aria-hidden="true">
        <Icon className="h-4 w-4" />
      </span>
      <span className="block min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] text-muted-foreground">
          <span>{when}</span>
          {isNew && <span className="font-semibold text-[#7a3a1e] dark:text-[#e8b79d]">{t('sharedEntries.new', 'New')}</span>}
          {row.before_connection && <span className="rounded-full bg-muted px-2.5 py-0.5 text-[13px] text-foreground/80">{t('sharedEntries.beforeConnecting', 'Before connecting')}</span>}
        </span>
        {title && <span className="mt-1 block font-display text-[20px] leading-snug text-foreground">{title}</span>}
        {body ? (
          <span className={`mt-1 whitespace-pre-line break-words ${row.kind === 'tool' ? 'text-[16px] leading-relaxed text-foreground' : 'font-display text-[20px] leading-snug text-foreground'} ${expanded ? 'hidden' : 'line-clamp-3'}`}>
            {row.kind === 'tool' ? body : `“${body}”`}
          </span>
        ) : group === 'checkins' && tags.length === 0 ? (
          <span className="mt-1 block text-[16px] text-muted-foreground">{t('sharedEntries.checkinNoWords', 'Checked in without a note.')}</span>
        ) : null}
        {tags.length > 0 && <span className="mt-1.5 block text-[15px] text-muted-foreground">{say('Felt: {{words}}', { words: tags.join(', ') })}</span>}
      </span>
      <ChevronDown className={`mt-1 h-5 w-5 shrink-0 self-start text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {expanded && (
        <div className="space-y-6 border-t border-border/60 px-5 pb-6 pt-5">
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
    </li>
  );
}
