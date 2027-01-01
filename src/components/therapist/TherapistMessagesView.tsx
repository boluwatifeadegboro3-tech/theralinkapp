import { useSay } from '@/i18n/plain';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { ArrowLeft, Search } from 'lucide-react';
import { isToday, isYesterday } from 'date-fns';
import { format as formatDate } from '@/lib/dateFormat';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import inboxPhoto from '@/assets/home-valley.webp';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ChatWindow } from '@/components/communication';
import { ReplyDraftCard } from './ReplyDraftCard';
import { Button } from '@/components/ui/button';
import type { Client } from './types';
import { waitedFor, waitingByConversation, type InboxRow, type Waiting } from '@/lib/inboxOrder';
import { LoadFailed } from '@/components/common/LoadFailed';

interface TherapistMessagesViewProps {
  activeClients: Client[];
  /** Opens the client's private workspace (by client user id). */
  onOpenWorkspace?: (clientUserId: string) => void;
  /** Opens the way to add a first client, for a therapist who has none. */
  onAddClient?: () => void;
}

interface ConversationMeta {
  lastContent: string | null;
  lastAt: string | null;
  lastFromMe: boolean;
  unread: number;
}

function shortTime(iso: string, yesterday: string): string {
  const d = new Date(iso);
  if (isToday(d)) return formatDate(d, 'HH:mm');
  if (isYesterday(d)) return yesterday;
  return formatDate(d, 'd MMM');
}

/**
 * A single inbox across the whole caseload — previously, messaging was only
 * reachable one client at a time from inside their own detail page, with no
 * way to see who had actually written without opening every client.
 */
export function TherapistMessagesView({ activeClients, onOpenWorkspace, onAddClient }: TherapistMessagesViewProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const { user } = useAuth();
  const [meta, setMeta] = useState<Record<string, ConversationMeta>>({});
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [selectedTcId, setSelectedTcId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [waiting, setWaiting] = useState<Record<string, Waiting>>({});
  const [nextSession, setNextSession] = useState<string | null>(null);

  const load = async () => {
    if (!user) return;
    const tcIds = activeClients.map((c) => c.therapistClientId).filter((id): id is string => !!id);
    if (tcIds.length === 0) {
      setMeta({});
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('therapist_client_messages')
      .select('therapist_client_id, content, created_at, sender_id, read_at')
      .in('therapist_client_id', tcIds)
      .order('created_at', { ascending: false })
      .limit(500);

    setLoadFailed(!!error);
    if (error) { setLoading(false); return; }

    const next: Record<string, ConversationMeta> = {};
    for (const row of (data ?? []) as { therapist_client_id: string; content: string; created_at: string; sender_id: string; read_at: string | null }[]) {
      const existing = next[row.therapist_client_id];
      if (!existing) {
        next[row.therapist_client_id] = { lastContent: row.content, lastAt: row.created_at, lastFromMe: row.sender_id === user.id, unread: 0 };
      }
      if (row.sender_id !== user.id && !row.read_at) {
        next[row.therapist_client_id] = {
          ...(next[row.therapist_client_id] ?? { lastContent: row.content, lastAt: row.created_at, lastFromMe: false, unread: 0 }),
          unread: (next[row.therapist_client_id]?.unread ?? 0) + 1,
        };
      }
    }
    setMeta(next);
    setWaiting(waitingByConversation((data ?? []) as InboxRow[], user.id));
    setLoading(false);
  };

  const tcIdsKey = activeClients
    .map((c) => c.therapistClientId)
    .filter((id): id is string => !!id)
    .sort()
    .join(',');

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    load();
    // therapist_client_messages has no therapist_id column directly — scope by
    // the set of this therapist's own relationship ids instead of subscribing
    // unfiltered to every therapist's messages. Keyed on the actual id set
    // (not just activeClients.length) so swapping one client for another of
    // the same caseload size still re-subscribes with the right filter.
    if (!tcIdsKey) return;
    const channel = supabase
      .channel(`therapist-messages-inbox-${user.id}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'therapist_client_messages', filter: `therapist_client_id=in.(${tcIdsKey})` }, () => load())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, tcIdsKey]);

  const conversations = useMemo(() => {
    return [...activeClients]
      .filter((c) => c.therapistClientId)
      .sort((a, b) => {
        const aAt = meta[a.therapistClientId!]?.lastAt;
        const bAt = meta[b.therapistClientId!]?.lastAt;
        if (aAt && bAt) return new Date(bAt).getTime() - new Date(aAt).getTime();
        if (aAt) return -1;
        if (bAt) return 1;
        return (a.profile.nickname || '').localeCompare(b.profile.nickname || '');
      });
  }, [activeClients, meta]);

  const selected = conversations.find((c) => c.therapistClientId === selectedTcId) ?? null;
  const defaultClientName = t('therapistMessagesView.defaultClientName');
  const totalUnread = Object.values(meta).reduce((sum, m) => sum + m.unread, 0);
  const needle = query.trim().toLowerCase();
  const shown = conversations.filter((c) => {
    const m = meta[c.therapistClientId!];
    if (unreadOnly && !(m?.unread > 0)) return false;
    if (!needle) return true;
    return (c.profile.nickname || '').toLowerCase().includes(needle) || (m?.lastContent || '').toLowerCase().includes(needle);
  });

  // Whoever is waiting for a reply comes first, longest wait at the top.
  const waitingShown = shown
    .filter((c) => waiting[c.therapistClientId!])
    .sort((a, b) => new Date(waiting[a.therapistClientId!].since).getTime() - new Date(waiting[b.therapistClientId!].since).getTime());
  const restShown = shown.filter((c) => !waiting[c.therapistClientId!]);

  const renderRow = (c: Client, index: number) => {
    const m = meta[c.therapistClientId!];
    const isActive = c.therapistClientId === selectedTcId;
    const name = c.profile.nickname || defaultClientName;
    const unread = (m?.unread ?? 0) > 0;
    const w = waiting[c.therapistClientId!];
    return (
      <li key={c.id} className="border-t border-border/60 first:border-t-0">
        <button
          type="button"
          onClick={() => setSelectedTcId(c.therapistClientId!)}
          aria-current={isActive ? 'true' : undefined}
          className={`-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-2xl px-2 py-3.5 text-left transition-colors ${isActive ? 'bg-primary/5' : 'hover:bg-muted/60'}`}
        >
          <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
            {name.charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
              <span className="flex min-w-0 items-center gap-2">
              <span className="truncate text-[15.5px] font-semibold text-foreground">{name}</span>
              {w && (
                <span className="shrink-0 rounded-full bg-safety/10 px-2 py-0.5 text-[11px] font-semibold text-safety">
                  {w.question
                    ? t('therapistMessagesView.question', 'Question · {{time}}', { time: waitedFor(w.since) })
                    : t('therapistMessagesView.waiting', 'Waiting {{time}}', { time: waitedFor(w.since) })}
                </span>
              )}
            </span>
              {m?.lastAt && <span className="shrink-0 text-xs text-muted-foreground">{shortTime(m.lastAt, yesterday)}</span>}
            </span>
            <span className="mt-0.5 flex items-center gap-2">
              <span className={`truncate text-sm ${unread ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>
                {m?.lastContent
                  ? `${m.lastFromMe ? t('therapistMessagesView.you', 'You: ') : ''}${m.lastContent}`
                  : t('therapistMessagesView.sayHello', 'No messages yet · Say hello')}
              </span>
              {unread && (
                <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#c4623a] px-1.5 text-[11px] font-bold text-white">
                  {m.unread > 9 ? '9+' : m.unread}
                </span>
              )}
            </span>
          </span>
        </button>
      </li>
    );
  };

  // The open conversation shows when the next session with this client is.
  useEffect(() => {
    if (!selectedTcId) return;
    let cancelled = false;
    supabase
      .from('therapist_client_video_sessions')
      .select('scheduled_for')
      .eq('therapist_client_id', selectedTcId)
      .gte('scheduled_for', new Date().toISOString())
      .order('scheduled_for', { ascending: true })
      .limit(1)
      .then(({ data }) => {
        if (!cancelled) setNextSession((data as { scheduled_for: string }[] | null)?.[0]?.scheduled_for ?? null);
      });
    return () => { cancelled = true; };
  }, [selectedTcId]);

  const yesterday = t('therapistMessagesView.yesterday', 'Yesterday');

  // Nobody to write to yet: no search, filters or empty chat, only the way to begin.
  if (activeClients.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4 sm:p-6">
        <PhotoHeader image={inboxPhoto} title={t('therapistMessagesView.title')} />
        <div className="px-1 pt-2">
          <p className="text-[17px] leading-relaxed text-foreground">{t('therapistMessagesView.noConnectedClients')}</p>
          {onAddClient && <Button className="mt-5 h-12 w-full rounded-full text-[16px] sm:w-auto sm:px-8" onClick={onAddClient}>{t('therapistEmptyState.addClient', 'Add a client')}</Button>}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-4 p-4 sm:p-6 max-w-5xl mx-auto w-full">
      <div className={selected ? 'hidden lg:block' : ''}>
        <PhotoHeader
          image={inboxPhoto}
          title={t('therapistMessagesView.title')}
          subtitle={conversations.length === 0
            ? undefined
            : totalUnread > 0
            ? say(conversations.length === 1 ? '{{unread}} unread · 1 person' : '{{unread}} unread · {{people}} people', { unread: totalUnread, people: conversations.length })
            : say(conversations.length === 1 ? '1 person' : '{{people}} people', { people: conversations.length })}
        />
      </div>

      {/* The chat fills the screen down to the bottom bar, so the message box
          sits at the bottom like any messaging app. */}
      <div className={`flex gap-4 ${selected
        ? 'h-[calc(100dvh-7rem-env(safe-area-inset-bottom))] lg:h-[calc(100dvh-15rem)] lg:min-h-[520px]'
        : 'flex-1 min-h-[420px]'}`}>
        {/* Conversation list — hidden on mobile once a conversation is open */}
        <div className={`w-full lg:w-96 lg:shrink-0 ${selected ? 'hidden lg:block' : 'block'}`}>
          <label className="relative block">
            <span className="sr-only">{t('therapistMessagesView.searchLabel', 'Search clients or messages')}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('therapistMessagesView.searchLabel', 'Search clients or messages')}
              className="h-12 w-full rounded-full border border-card-border bg-card pl-11 pr-4 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <div className="mt-3 flex gap-2" role="group" aria-label={t('therapistMessagesView.filterLabel', 'Show')}>
            <button type="button" aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${!unreadOnly ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-muted-foreground'}`}>
              {t('therapistMessagesView.all', 'All')}
            </button>
            <button type="button" aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)} className={`rounded-full border px-4 py-2 text-sm font-semibold ${unreadOnly ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-muted-foreground'}`}>
              {t('therapistMessagesView.unread', 'Unread')}{totalUnread > 0 ? ` · ${totalUnread}` : ''}
            </button>
          </div>

          {loadFailed && <LoadFailed onRetry={() => { void load(); }} className="mt-3" message={t('therapistMessagesView.loadFailed', 'New messages could not load. Someone may be waiting for a reply.')} />}
          <div className="mt-3 rounded-3xl border border-card-border bg-card px-4">
          {loading ? (
            <div className="py-4 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">{t('therapistMessagesView.noMatches', 'No conversations match.')}</p>
          ) : (
            <>
              {waitingShown.length > 0 && (
                <h2 className="px-1 pb-1 pt-3 font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t('therapistMessagesView.waitingOnYou', 'Waiting on you · {{count}}', { count: waitingShown.length })}
                </h2>
              )}
              {waitingShown.length > 0 && <ul>{waitingShown.map((c) => renderRow(c, shown.indexOf(c)))}</ul>}
              {waitingShown.length > 0 && restShown.length > 0 && (
                <h2 className="px-1 pb-1 pt-4 font-sans text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  {t('therapistMessagesView.upToDate', 'Up to date')}
                </h2>
              )}
              {restShown.length > 0 && <ul>{restShown.map((c) => renderRow(c, shown.indexOf(c)))}</ul>}
            </>
          )}
          </div>
        </div>

        {/* Chat pane */}
        <div className={`flex-1 min-w-0 flex-col overflow-hidden rounded-3xl border border-card-border bg-card ${selected ? 'flex' : 'hidden lg:flex'}`}>
          {selected ? (
            <>
              <div className="flex items-center gap-3 border-b border-border px-3 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedTcId(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-muted/70 hover:bg-muted lg:hidden"
                  aria-label={t('therapistMessagesView.backAria')}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-semibold text-white">
                  {(selected.profile.nickname || defaultClientName).charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-base font-semibold">{selected.profile.nickname || defaultClientName}</span>
                  {nextSession && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {t('therapistMessagesView.nextSession', 'Next session {{when}}', { when: formatDate(new Date(nextSession), 'EEE d MMM, HH:mm') })}
                    </span>
                  )}
                </span>
                {onOpenWorkspace && (
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace(selected.client_user_id)}
                    className="ml-auto shrink-0 rounded-full border border-card-border px-3.5 py-2 text-sm font-semibold text-primary hover:bg-muted"
                  >
                    {t('therapistMessagesView.workspace', 'Workspace')}
                  </button>
                )}
              </div>
              <div className="flex-1 min-h-0">
                <ChatWindow
                  therapistClientId={selected.therapistClientId!}
                  otherPartyName={selected.profile.nickname || defaultClientName}
                  viewerRole="therapist"
                  renderAboveInput={waiting[selected.therapistClientId!] ? (fill) => (
                    <ReplyDraftCard
                      therapistClientId={selected.therapistClientId!}
                      waitingSince={waiting[selected.therapistClientId!].since + (meta[selected.therapistClientId!]?.lastAt ?? '')}
                      clientName={selected.profile.nickname || defaultClientName}
                      onUse={fill}
                    />
                  ) : undefined}
                />
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
              {t('therapistMessagesView.selectConversation')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
