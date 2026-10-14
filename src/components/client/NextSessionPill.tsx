import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseISO } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { CalendarDays } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface NextSession {
  scheduled_for: string;
  therapist_name: string | null;
}

export function NextSessionPill({
  className = '',
  onVisibilityChange,
}: {
  className?: string;
  /** Lets a parent section (e.g. "Your support") hide its own header when
   * every card inside it has nothing to show. */
  onVisibilityChange?: (visible: boolean) => void;
}) {
  const { user } = useAuth();
  const [session, setSession] = useState<NextSession | null>(null);

  useEffect(() => {
    onVisibilityChange?.(session !== null);
  }, [session, onVisibilityChange]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data: conn } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .limit(5);

      if (!conn || conn.length === 0) return;
      const tcIds = conn.map((c) => c.id);

      const { data: sess } = await (supabase as any)
        .from('therapist_client_video_sessions')
        .select('scheduled_for, therapist_client_id')
        .in('therapist_client_id', tcIds)
        .eq('status', 'scheduled')
        .gte('scheduled_for', new Date().toISOString())
        .order('scheduled_for', { ascending: true })
        .limit(1);

      if (!sess || sess.length === 0) return;
      const matched = conn.find((c) => c.id === sess[0].therapist_client_id);
      let name: string | null = null;
      if (matched?.therapist_user_id) {
        const { data: prof } = await supabase
          .from('therapist_profiles_public')
          .select('nickname')
          .eq('id', matched.therapist_user_id)
          .maybeSingle();
        name = prof?.nickname ?? null;
      }
      if (!cancelled) {
        setSession({ scheduled_for: sess[0].scheduled_for, therapist_name: name });
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (!session) return null;

  const d = parseISO(session.scheduled_for);
  const label = `${format(d, 'EEE d MMM')} · ${format(d, 'h:mm a')}${session.therapist_name ? ` · ${session.therapist_name}` : ''}`;

  return (
    <Link
      to="/my-therapist"
      className={`inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium transition-colors hover:opacity-90 ${className}`}
      style={{ background: 'var(--positive-bg)', color: '#2d4a3e', border: '1px solid var(--positive-border)' }}
    >
      <CalendarDays className="h-4 w-4 shrink-0" />
      <span className="truncate">{label}</span>
    </Link>
  );
}
