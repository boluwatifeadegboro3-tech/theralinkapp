import { useState, useEffect, useCallback } from 'react';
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
    | 'unknown';
}

export interface SendResult {
  ok: boolean;
  riskFlagged?: boolean;
  reason?: MessagingStatus['reason'] | 'send_failed';
}

interface UseTherapistClientChatProps {
  therapistClientId: string;
}

export function useTherapistClientChat({ therapistClientId }: UseTherapistClientChatProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('communication');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<MessagingStatus>({ allowed: true, reason: 'ok' });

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

      // Messaging is always allowed otherwise — the "therapist hasn't enabled
      // between sessions messages" banner has been removed.
      setStatus({ allowed: true, reason: 'ok' });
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
  }, [therapistClientId, user]);

  const fetchMessages = useCallback(async () => {
    if (!therapistClientId) return;

    try {
      const { data, error } = await supabase
        .from('therapist_client_messages')
        .select('*')
        .eq('therapist_client_id', therapistClientId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages((data as ChatMessage[]) || []);
    } catch (err) {
      console.error('Error fetching messages:', err);
      toast({
        title: t('chatWindow.loadErrorTitle'),
        description: t('chatWindow.loadErrorDescription'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [therapistClientId, toast, t]);

  // Realtime subscription
  useEffect(() => {
    if (!therapistClientId) return;

    fetchMessages();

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
      supabase.removeChannel(channel);
    };
  }, [therapistClientId, fetchMessages]);

  // Send a message. Runs crisis-language detection before persisting.
  // - No push notification is fired for regular messages: the therapist sees
  //   them when they next open Theralink (matches the boundaries model).
  // - If risk language is detected, the message is inserted, then flagged
  //   via `flag_client_message_risk` which raises a safeguarding risk_flag
  //   that breaks through Quiet Mode on the therapist's dashboard.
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

        if (risk.flagged && inserted?.id) {
          // Best-effort safeguarding flag; do not fail the message if this errors.
          await supabase
            .rpc('flag_client_message_risk', {
              p_message_id: inserted.id,
              p_terms: risk.terms,
            })
            .then(({ error: e }) => {
              if (e) console.warn('flag_client_message_risk failed:', e.message);
            });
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

  const unreadCount = user
    ? messages.filter((m) => m.sender_id !== user.id && !m.read_at).length
    : 0;

  return {
    messages,
    loading,
    sending,
    sendMessage,
    markAsRead,
    unreadCount,
    status,
    refetch: fetchMessages,
  };
}
