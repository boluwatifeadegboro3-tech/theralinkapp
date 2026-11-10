import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ChatWindow } from '@/components/communication';
import { EmptyState } from '@/components/common/EmptyState';
import type { Client } from './types';

interface TherapistMessagesViewProps {
  activeClients: Client[];
}

interface ConversationMeta {
  lastContent: string | null;
  lastAt: string | null;
  unread: number;
}

/**
 * A single inbox across the whole caseload — previously, messaging was only
 * reachable one client at a time from inside their own detail page, with no
 * way to see who had actually written without opening every client.
 */
export function TherapistMessagesView({ activeClients }: TherapistMessagesViewProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [meta, setMeta] = useState<Record<string, ConversationMeta>>({});
  const [loading, setLoading] = useState(true);
  const [selectedTcId, setSelectedTcId] = useState<string | null>(null);

  const load = async () => {
    if (!user) return;
    const tcIds = activeClients.map((c) => c.therapistClientId).filter((id): id is string => !!id);
    if (tcIds.length === 0) {
      setMeta({});
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from('therapist_client_messages')
      .select('therapist_client_id, content, created_at, sender_id, read_at')
      .in('therapist_client_id', tcIds)
      .order('created_at', { ascending: false })
      .limit(500);

    const next: Record<string, ConversationMeta> = {};
    for (const row of (data ?? []) as { therapist_client_id: string; content: string; created_at: string; sender_id: string; read_at: string | null }[]) {
      const existing = next[row.therapist_client_id];
      if (!existing) {
        next[row.therapist_client_id] = { lastContent: row.content, lastAt: row.created_at, unread: 0 };
      }
      if (row.sender_id !== user.id && !row.read_at) {
        next[row.therapist_client_id] = {
          ...(next[row.therapist_client_id] ?? { lastContent: row.content, lastAt: row.created_at, unread: 0 }),
          unread: (next[row.therapist_client_id]?.unread ?? 0) + 1,
        };
      }
    }
    setMeta(next);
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

  return (
    <div className="h-full flex flex-col p-4 sm:p-6 max-w-5xl mx-auto w-full">
      <header className="mb-4">
        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" /> {t('therapistMessagesView.title')}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{t('therapistMessagesView.subtitle')}</p>
      </header>

      <div className="flex-1 min-h-[420px] rounded-2xl border border-border bg-card overflow-hidden flex">
        {/* Conversation list — hidden on mobile once a conversation is open */}
        <div className={`w-full lg:w-80 lg:shrink-0 border-r border-border overflow-y-auto ${selected ? 'hidden lg:block' : 'block'}`}>
          {loading ? (
            <div className="p-4 space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <EmptyState title={t('therapistMessagesView.noConnectedClients')} compact />
          ) : (
            <ul>
              {conversations.map((c) => {
                const m = meta[c.therapistClientId!];
                const isActive = c.therapistClientId === selectedTcId;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedTcId(c.therapistClientId!)}
                      className={`w-full text-left px-4 py-3 border-b border-border/60 transition-colors ${
                        isActive ? 'bg-primary/5' : 'hover:bg-muted/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground truncate">
                          {c.profile.nickname || defaultClientName}
                        </span>
                        {m?.unread > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold leading-[18px] text-center shrink-0">
                            {m.unread > 9 ? '9+' : m.unread}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {m?.lastContent ?? t('therapistMessagesView.noMessagesYet')}
                      </p>
                      {m?.lastAt && (
                        <p className="text-[11px] text-muted-foreground/70 mt-0.5">
                          {formatDistanceToNow(new Date(m.lastAt), { addSuffix: true })}
                        </p>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Chat pane */}
        <div className={`flex-1 min-w-0 flex-col ${selected ? 'flex' : 'hidden lg:flex'}`}>
          {selected ? (
            <>
              <div className="lg:hidden flex items-center gap-2 px-3 py-2 border-b border-border">
                <button
                  type="button"
                  onClick={() => setSelectedTcId(null)}
                  className="p-1.5 rounded-full hover:bg-muted"
                  aria-label={t('therapistMessagesView.backAria')}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <span className="text-sm font-medium">{selected.profile.nickname || defaultClientName}</span>
              </div>
              <div className="flex-1 min-h-0">
                <ChatWindow
                  therapistClientId={selected.therapistClientId!}
                  otherPartyName={selected.profile.nickname || defaultClientName}
                  viewerRole="therapist"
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
