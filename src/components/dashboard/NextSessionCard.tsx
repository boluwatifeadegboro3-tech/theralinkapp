import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO, differenceInCalendarDays } from 'date-fns';
import { CalendarClock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface NextSession {
  id: string;
  scheduled_for: string;
  therapist_user_id: string;
  therapist_name: string | null;
  therapist_avatar: string | null;
}

function initialsOf(name: string | null): string {
  if (!name) return 'T';
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || 'T';
}

export function NextSessionCard() {
  const { user } = useAuth();
  const [session, setSession] = useState<NextSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      // Find this client's connection -> upcoming scheduled session
      const { data: conn } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .limit(5);

      if (!conn || conn.length === 0) {
        if (!cancelled) setLoading(false);
        return;
      }

      const tcIds = conn.map((c) => c.id);

      const { data: sess } = await (supabase as any)
        .from('therapist_client_video_sessions')
        .select('id, scheduled_for, therapist_client_id')
        .in('therapist_client_id', tcIds)
        .eq('status', 'scheduled')
        .gte('scheduled_for', new Date().toISOString())
        .order('scheduled_for', { ascending: true })
        .limit(1);

      if (!sess || sess.length === 0) {
        if (!cancelled) setLoading(false);
        return;
      }

      const s = sess[0];
      const matchedConn = conn.find((c) => c.id === s.therapist_client_id);
      const therapistUserId = matchedConn?.therapist_user_id;

      let therapistName: string | null = null;
      let therapistAvatar: string | null = null;
      if (therapistUserId) {
        const { data: prof } = await supabase
          .from('therapist_profiles_public')
          .select('nickname, therapist_avatar_url')
          .eq('id', therapistUserId)
          .maybeSingle();
        therapistName = prof?.nickname ?? null;
        therapistAvatar = prof?.therapist_avatar_url ?? null;
      }

      if (!cancelled) {
        setSession({
          id: s.id,
          scheduled_for: s.scheduled_for,
          therapist_user_id: therapistUserId || '',
          therapist_name: therapistName,
          therapist_avatar: therapistAvatar,
        });
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (loading || !session) return null;

  const date = parseISO(session.scheduled_for);
  const days = differenceInCalendarDays(date, new Date());
  const dayLabel = days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`;

  return (
    <Link
      to="/my-therapist"
      className="block rounded-[20px] bg-card border-[1.5px] border-card-border p-5 hover:border-primary/40 transition-colors"
    >
      <p className="eyebrow mb-3">Next session</p>

      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-cream font-medium text-sm shrink-0"
          style={{ background: 'linear-gradient(135deg, hsl(var(--sage)) 0%, #6a9c8a 100%)' }}
        >
          {session.therapist_avatar ? (
            <img src={session.therapist_avatar} alt={session.therapist_name || ''} className="w-full h-full rounded-2xl object-cover" />
          ) : (
            initialsOf(session.therapist_name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground truncate">
            {session.therapist_name || 'Your therapist'}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1.5">
            <CalendarClock className="h-3 w-3" />
            {format(date, 'EEEE')} · {format(date, 'h:mm a')}
          </p>
        </div>

        <span className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-primary/12 text-primary">
          {dayLabel}
        </span>
      </div>
    </Link>
  );
}
