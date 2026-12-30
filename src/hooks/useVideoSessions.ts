import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { channelId } from '@/lib/realtime';

export interface VideoSession {
  id: string;
  therapist_client_id: string;
  room_name: string;
  join_url: string | null;
  calendar_event_id: string | null;
  scheduled_for: string;
  duration_minutes: number;
  status: 'scheduled' | 'active' | 'completed' | 'cancelled';
  notes: string | null;
  created_by: string;
  created_at: string;
}

interface UseVideoSessionsProps {
  therapistClientId?: string;
}

export function useVideoSessions({ therapistClientId }: UseVideoSessionsProps = {}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('communication');
  const [sessions, setSessions] = useState<VideoSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // Preferred join URL: Zoom link if available, otherwise Jitsi room.
  const getJoinUrl = (session: VideoSession) => {
    return session.join_url || `https://meet.jit.si/${session.room_name}`;
  };

  // Backward compatibility helper.
  const getJitsiUrl = (roomName: string) => {
    return `https://meet.jit.si/${roomName}`;
  };

  // Fetch sessions
  const fetchSessions = useCallback(async () => {
    if (!user) return;

    try {
      let query = supabase
        .from('therapist_client_video_sessions')
        .select('*')
        .order('scheduled_for', { ascending: true });

      if (therapistClientId) {
        query = query.eq('therapist_client_id', therapistClientId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setSessions((data as VideoSession[]) || []);
      setFailed(false);
    } catch (err) {
      setFailed(true);
      console.error('Error fetching video sessions:', err);
    } finally {
      setLoading(false);
    }
  }, [user, therapistClientId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchSessions();
  }, [fetchSessions]);

  // Realtime subscription. without this, a session created elsewhere (e.g.
  // the client accepting a therapist's proposed time slot in
  // SessionSlotPicker, which inserts straight into this table via the
  // accept_session_slot_proposal RPC) never appears here until the next
  // full reload — any Sessions tab mounted alongside that picker stayed
  // stale. RLS scopes which rows a client actually receives.
  useEffect(() => {
    if (!user) return;
    const filter = therapistClientId ? `therapist_client_id=eq.${therapistClientId}` : undefined;
    const channel = supabase
      .channel(`video-sessions-${therapistClientId ?? 'all'}-${channelId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'therapist_client_video_sessions', filter },
        () => fetchSessions()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, therapistClientId, fetchSessions]);

  // Create a new session
  const createSession = useCallback(
    async (data: {
      therapistClientId: string;
      scheduledFor: Date;
      durationMinutes?: number;
      notes?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');

      // Generate unique room name
      const roomName = `theralink-tc-${crypto.randomUUID().slice(0, 12)}`;

      const { data: inserted, error } = await supabase
        .from('therapist_client_video_sessions')
        .insert({
          therapist_client_id: data.therapistClientId,
          room_name: roomName,
          scheduled_for: data.scheduledFor.toISOString(),
          duration_minutes: data.durationMinutes || 60,
          notes: data.notes || null,
          created_by: user.id,
        })
        .select('id')
        .single();

      if (error) throw error;

      if (inserted?.id) {
        // Best-effort integrations (Zoom meeting + Google Calendar event).
        try {
          await supabase.functions.invoke('sync-video-session-integrations', {
            body: { video_session_id: inserted.id, action: 'create' },
          });
        } catch (integrationErr) {
          // Non-blocking: session exists even if Zoom/Calendar fails.
          console.error('Session integration sync failed', integrationErr);
        }
      }

      toast({
        title: t('videoSessionCard.scheduledToastTitle'),
        description: t('videoSessionCard.scheduledToastDescription'),
      });

      await fetchSessions();
    },
    [user, toast, fetchSessions, t]
  );

  // Update session status
  const updateSessionStatus = useCallback(
    async (sessionId: string, status: VideoSession['status']) => {
      const { error } = await supabase
        .from('therapist_client_video_sessions')
        .update({ status })
        .eq('id', sessionId);

      if (error) throw error;
      await fetchSessions();
    },
    [fetchSessions]
  );

  // Cancel a session
  const cancelSession = useCallback(
    async (sessionId: string) => {
      const session = sessions.find((s) => s.id === sessionId);

      try {
        await updateSessionStatus(sessionId, 'cancelled');
      } catch (err) {
        console.error('Error cancelling video session:', err);
        toast({
          title: t('videoSessionCard.cancelFailedToastTitle'),
          description: t('videoSessionCard.cancelFailedToastDescription'),
          variant: 'destructive',
        });
        return;
      }

      if (session?.calendar_event_id) {
        try {
          await supabase.functions.invoke('sync-video-session-integrations', {
            body: { video_session_id: sessionId, action: 'cancel' },
          });
        } catch (integrationErr) {
          console.error('Session cancellation sync failed', integrationErr);
        }
      }

      toast({
        title: t('videoSessionCard.cancelledToastTitle'),
        description: t('videoSessionCard.cancelledToastDescription'),
      });
    },
    [updateSessionStatus, toast, sessions, t]
  );

  // Get upcoming sessions
  const upcomingSessions = sessions.filter(
    (s) =>
      s.status === 'scheduled' &&
      new Date(s.scheduled_for) > new Date()
  );

  return {
    sessions,
    upcomingSessions,
    loading,
    failed,
    createSession,
    updateSessionStatus,
    cancelSession,
    getJoinUrl,
    getJitsiUrl,
    refetch: fetchSessions,
  };
}
