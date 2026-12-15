import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { scanForCrisisLanguage } from '@/lib/riskDetection';

export interface ChatMessage {
  id: string;
  therapist_client_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
  risk_flagged?: boolean;
  risk_terms?: string[] | null;
}

export interface QuietHours {
  enabled: boolean;
  start_time: string;
  end_time: string;
  timezone: string;
}

export interface MessagingStatus {
  allowed: boolean;
  reason:
    | 'ok'
    | 'therapist_disabled_global'
    | 'therapist_disabled_for_client'
    | 'inactive'
    | 'not_connected'
    | 'unauthenticated'
    | 'billing_locked'
    | 'quiet_hours'
    | 'unknown';
  /** Present whenever the therapist has quiet hours enabled, regardless of
   * whether they're the (or a) reason messaging is currently blocked — lets
   * the UI show the schedule proactively, not just while it's active. */
  quietHours?: QuietHours | null;
}

export interface SendResult {
  ok: boolean;
  riskFlagged?: boolean;
  reason?: MessagingStatus['reason'] | 'send_failed';
}

interface UseTherapistClientChatProps {
  therapistClientId: string;
  /** Defaults to 'client' — matches ChatWindow's own default (the safer one). */
  viewerRole?: 'client' | 'therapist';
}

export function useTherapistClientChat({ therapistClientId, viewerRole = 'client' }: UseTherapistClientChatProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('communication');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<MessagingStatus>({ allowed: true, reason: 'ok' });
  const currentId = useRef(therapistClientId);
  useEffect(() => { currentId.current = therapistClientId; }, [therapistClientId]);

  // Resolve messaging permission (clients only; therapists are always allowed to send)
  useEffect(() => {
    let cancelled = false;
    if (!therapistClientId || !user) return;

    const resolveStatus = async () => {
      // Check billing lock first (applies to both sides)
      const { data: locked } = await supabase.rpc('is_client_billing_locked', {
        p_therapist_client_id: therapistClientId,
      });
      if (cancelled) return;
      if (locked === true) {
        setStatus({ allowed: false, reason: 'billing_locked' });
        return;
      }

      if (viewerRole !== 'client') {
        setStatus({ allowed: true, reason: 'ok' });
        return;
      }

      // A therapist can disable messaging globally (profiles.allow_client_
      // messaging) or for this one client (therapist_clients.messaging_
      // disabled) — the client INSERT RLS policy enforces both, but until
      // now nothing here checked client_messaging_status (an RPC that's
      // existed since the toggle shipped), so a disabled client saw a fully
      // enabled input that silently failed at the DB layer with no
      // explanation. client_user_id scopes the RPC's own lookup, so calling
      // it as the therapist would misreport — hence the viewerRole guard above.
      const { data: messagingStatus } = await supabase.rpc('client_messaging_status', {
        p_therapist_client_id: therapistClientId,
      });
      if (cancelled) return;
      const result = messagingStatus as { allowed?: boolean; reason?: string; quiet_hours?: QuietHours | null } | null;
      if (result && typeof result.allowed === 'boolean') {
        setStatus({
          allowed: result.allowed,
          reason: (result.reason ?? 'ok') as MessagingStatus['reason'],
          quietHours: result.quiet_hours ?? null,
        });
      } else {
        // RPC returned nothing usable (network hiccup, etc.) — fail open.
        // The INSERT RLS policy is the real enforcement; this status is
        // only for explaining a block in the UI, not the security boundary.
        setStatus({ allowed: true, reason: 'ok' });
      }
    };

    resolveStatus();

    // Re-resolve when the parent therapist_clients row changes (e.g. messaging toggled).
    const channel = supabase
      .channel(`chat-status-${therapistClientId}-${channelId()}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'therapist_clients',
          filter: `id=eq.${therapistClientId}`,
        },
        () => resolveStatus()
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [therapistClientId, user, viewerRole]);

  const fetchMessages = useCallback(async () => {
    if (!therapistClientId) return;

    try {
      const { data, error } = await supabase
        .from('therapist_client_messages')
        .select('*')
        .eq('therapist_client_id', therapistClientId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      // A slow answer for a conversation that is no longer open is dropped.
      if (currentId.current !== therapistClientId) return;
      // Keep any message still being sent so a catch-up fetch never hides it.
      setMessages((prev) => [...((data as ChatMessage[]) || []), ...prev.filter((m) => m.id.startsWith('temp-'))]);
    } catch (err) {
      console.error('Error fetching messages:', err);
      toast({
        title: t('chatWindow.loadErrorTitle'),
        description: t('chatWindow.loadErrorDescription'),
        variant: 'destructive',
      });
    } finally {
      if (currentId.current === therapistClientId) setLoading(false);
    }
  }, [therapistClientId, toast, t]);

  // Switching to another conversation must never show the previous one's
  // messages while the new ones load.
  const [shownFor, setShownFor] = useState(therapistClientId);
  if (shownFor !== therapistClientId) {
    setShownFor(therapistClientId);
    setMessages([]);
    setLoading(true);
  }

  // Realtime subscription
  useEffect(() => {
    if (!therapistClientId) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchMessages();

    // A phone that sleeps or a tab left in the background can miss realtime
    // events; catch up whenever the chat becomes visible again.
    const onVisible = () => { if (document.visibilityState === 'visible') void fetchMessages(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onVisible);

    const channel = supabase
      .channel(`chat-${therapistClientId}-${channelId()}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'therapist_client_messages',
          filter: `therapist_client_id=eq.${therapistClientId}`,
        },
        (payload) => {
          const newMessage = payload.new as ChatMessage;
          setMessages((prev) => {
            if (prev.some((m) => m.id === newMessage.id)) return prev;
            return [...prev, newMessage];
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'therapist_client_messages',
          filter: `therapist_client_id=eq.${therapistClientId}`,
        },
        (payload) => {
          const updatedMessage = payload.new as ChatMessage;
          setMessages((prev) =>
            prev.map((m) => (m.id === updatedMessage.id ? updatedMessage : m))
          );
        }
      )
      .subscribe();

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
      supabase.removeChannel(channel);
    };
  }, [therapistClientId, fetchMessages]);

  // Send a message. Runs crisis-language detection client-side too, but
  // only to drive the immediate "show crisis resources to the sender" UI
  // (see riskFlagged in the return value) — the safeguarding risk_flags
  // write that actually alerts the therapist (breaking through Quiet Mode)
  // happens server-side, automatically, via a BEFORE INSERT trigger on
  // therapist_client_messages (see migration
  // 20261016120000_server_side_message_risk_scan.sql). That used to be a
  // separate client-initiated "best-effort" RPC call made *after* the
  // insert — if it failed or never fired, the message landed completely
  // unflagged. Doing the real scan server-side on every insert means it
  // can't be skipped by a flaky connection or a modified client.
  const sendMessage = useCallback(
    async (content: string): Promise<SendResult> => {
      if (!user || !therapistClientId || !content.trim()) {
        return { ok: false, reason: 'send_failed' };
      }
      if (status.reason === 'billing_locked') {
        toast({
          title: t('chatWindow.billingLockedTitle'),
          description: t('chatWindow.billingLockedDescription'),
          variant: 'destructive',
        });
        return { ok: false, reason: 'billing_locked' };
      }

      const trimmed = content.trim();
      const risk = scanForCrisisLanguage(trimmed);
      const tempId = `temp-${Date.now()}`;
      const optimistic: ChatMessage = {
        id: tempId,
        therapist_client_id: therapistClientId,
        sender_id: user.id,
        content: trimmed,
        read_at: null,
        created_at: new Date().toISOString(),
        risk_flagged: risk.flagged,
        risk_terms: risk.terms,
      };

      setMessages((prev) => [...prev, optimistic]);
      setSending(true);
      try {
        const { data: inserted, error } = await supabase
          .from('therapist_client_messages')
          .insert({
            therapist_client_id: therapistClientId,
            sender_id: user.id,
            content: trimmed,
          })
          .select('*')
          .single();

        if (error) {
          throw error;
        }

        if (inserted) {
          // The realtime INSERT subscription can race this response and add the
          // real row (by its real id) before we get here. If that already
          // happened, just drop our temp placeholder instead of replacing it -
          // otherwise both the realtime-added row and this replacement end up
          // in the list under the same id, rendering the message twice.
          setMessages((prev) =>
            prev.some((m) => m.id === inserted.id)
              ? prev.filter((m) => m.id !== tempId)
              : prev.map((m) => (m.id === tempId ? (inserted as ChatMessage) : m))
          );
        }

        return { ok: true, riskFlagged: risk.flagged };
      } catch (err: any) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        console.error('Error sending message:', err);
        toast({
          title: t('chatWindow.sendErrorTitle'),
          description: t('chatWindow.sendErrorDescription'),
          variant: 'destructive',
        });
        return { ok: false, reason: 'send_failed' };
      } finally {
        setSending(false);
      }
    },
    [user, therapistClientId, toast, status.reason, t]
  );

  const markAsRead = useCallback(async () => {
    if (!user || !therapistClientId) return;

    const unreadMessages = messages.filter(
      (m) => m.sender_id !== user.id && !m.read_at
    );

    if (unreadMessages.length === 0) return;

    try {
      const { error } = await supabase
        .from('therapist_client_messages')
        .update({ read_at: new Date().toISOString() })
        .in(
          'id',
          unreadMessages.map((m) => m.id)
        );

      if (error) throw error;
    } catch (err) {
      console.error('Error marking messages as read:', err);
    }
  }, [user, therapistClientId, messages]);

  return {
    messages,
    loading,
    sending,
    sendMessage,
    markAsRead,
    status,
    refetch: fetchMessages,
  };
}
