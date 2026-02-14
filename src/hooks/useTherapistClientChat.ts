import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

export interface ChatMessage {
  id: string;
  therapist_client_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
}

interface UseTherapistClientChatProps {
  therapistClientId: string;
}

export function useTherapistClientChat({ therapistClientId }: UseTherapistClientChatProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Fetch initial messages
  const fetchMessages = useCallback(async () => {
    if (!therapistClientId) return;

    try {
      const { data, error } = await supabase
        .from('therapist_client_messages')
        .select('*')
        .eq('therapist_client_id', therapistClientId)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);
    } catch (err) {
      console.error('Error fetching messages:', err);
      toast({
        title: 'Error',
        description: 'Failed to load messages',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }, [therapistClientId, toast]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!therapistClientId) return;

    fetchMessages();

    const channel = supabase
      .channel(`chat-${therapistClientId}`)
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
            // Avoid duplicates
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

  // Send a message and trigger push notification to the other party
  const sendMessage = useCallback(
    async (content: string) => {
      if (!user || !therapistClientId || !content.trim()) return;

      setSending(true);
      try {
        const { error } = await supabase
          .from('therapist_client_messages')
          .insert({
            therapist_client_id: therapistClientId,
            sender_id: user.id,
            content: content.trim(),
          });

        if (error) throw error;

        // Send push notification to the other party (fire-and-forget)
        try {
          // Look up the therapist_clients record to find the recipient
          const { data: tc } = await supabase
            .from('therapist_clients')
            .select('therapist_user_id, client_user_id')
            .eq('id', therapistClientId)
            .single();

          if (tc) {
            const recipientId = tc.therapist_user_id === user.id
              ? tc.client_user_id
              : tc.therapist_user_id;

            const { data: sessionData } = await supabase.auth.getSession();
            const token = sessionData?.session?.access_token;

            if (token && recipientId) {
              supabase.functions.invoke('send-therapist-reply-push', {
                body: {
                  user_id: recipientId,
                  title: '💬 New Message',
                  body: 'You have a new message. Tap to read.',
                  url: '/dashboard',
                },
              }).catch(() => { /* ignore push errors */ });
            }
          }
        } catch {
          // Push notification is best-effort, don't fail the message send
        }
      } catch (err) {
        console.error('Error sending message:', err);
        toast({
          title: 'Error',
          description: 'Failed to send message',
          variant: 'destructive',
        });
      } finally {
        setSending(false);
      }
    },
    [user, therapistClientId, toast]
  );

  // Mark messages as read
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

  // Get unread count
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
    refetch: fetchMessages,
  };
}
