import { useEffect, useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { addMinutes, format, isSameDay, parseISO } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { VideoSessionCard } from '@/components/communication';
import type { VideoSession } from '@/hooks/useVideoSessions';
import type { Client } from './types';

interface TherapistSessionsViewProps {
  activeClients: Client[];
}

type Bucket = 'today' | 'upcoming' | 'past';

const TABS: { key: Bucket; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'past', label: 'Past' },
];

/**
 * Every session across the whole caseload — today, upcoming and past —
 * with the join link opening 10 minutes before the start time.
 */
export function TherapistSessionsView({ activeClients }: TherapistSessionsViewProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sessions, setSessions] = useState<VideoSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Bucket>('today');

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_client_video_sessions')
      .select('*')
      .order('scheduled_for', { ascending: true });
    setSessions((data as VideoSession[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    load();
    const channel = supabase
      .channel(`therapist-sessions-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'therapist_client_video_sessions' },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [user]);

  const nameFor = (tcId: string) =>
    activeClients.find((c) => c.therapistClientId === tcId)?.profile?.nickname || 'Client';

  const buckets = useMemo(() => {
    const now = new Date();
    const today: VideoSession[] = [];
    const upcoming: VideoSession[] = [];
    const past: VideoSession[] = [];
    for (const s of sessions) {
      const start = parseISO(s.scheduled_for);
      const end = addMinutes(start, s.duration_minutes || 50);
      if (s.status === 'scheduled' && isSameDay(start, now)) today.push(s);
      else if (s.status === 'scheduled' && end > now) upcoming.push(s);
      else past.push(s);
    }
    past.reverse();
    return { today, upcoming, past };
  }, [sessions]);

  const cancelSession = async (id: string) => {
    const { error } = await supabase
      .from('therapist_client_video_sessions')
      .update({ status: 'cancelled' })
      .eq('id', id);
    if (error) {
      toast({ title: "Couldn't cancel", description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Session cancelled', description: 'Your client has been updated.' });
    load();
  };

  const list = buckets[tab];

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full space-y-4">
      <header>
        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" /> Sessions
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Everything booked across your caseload. Join links open 10 minutes before the start.
        </p>
      </header>

      <div className="flex gap-1.5">
        {TABS.map((tItem) => (
          <button
            key={tItem.key}
            onClick={() => setTab(tItem.key)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              tab === tItem.key
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-muted-foreground border-border hover:border-primary/40'
            }`}
          >
            {tItem.label} ({buckets[tItem.key].length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <p className="text-sm text-muted-foreground py-6 text-center">
          {tab === 'past' ? 'No past sessions yet.' : 'Nothing booked here yet.'}
        </p>
      ) : (
        <div className="space-y-3">
          {list.map((s) => (
            <div key={s.id} className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground px-1">
                {nameFor(s.therapist_client_id)} · {format(parseISO(s.scheduled_for), 'EEE d MMM')}
              </p>
              <VideoSessionCard
                session={s}
                onJoin={(session) =>
                  window.open(session.join_url || `https://meet.jit.si/${session.room_name}`, '_blank')
                }
                onCancel={cancelSession}
                showCancelButton={tab !== 'past'}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
