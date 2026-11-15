import { useEffect, useState } from 'react';
import { addMinutes } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { format } from '@/lib/dateFormat';
import { Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVideoSessions } from '@/hooks/useVideoSessions';

/**
 * Next scheduled video call, shown on both home screens. The join button
 * unlocks 10 minutes before the start time and stays open until the end.
 * Renders nothing when no call is booked.
 */
export function NextVideoCallCard() {
  const { sessions, getJoinUrl } = useVideoSessions();
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30_000); return () => clearInterval(id); }, []);

  const next = sessions.find((s) => {
    if (s.status !== 'scheduled' && s.status !== 'active') return false;
    return addMinutes(new Date(s.scheduled_for), s.duration_minutes) > now;
  });
  if (!next) return null;

  const start = new Date(next.scheduled_for);
  const { canJoin, opensInMinutes: opensIn } = videoJoinState(next.scheduled_for, next.duration_minutes, now, next.status);
  // Therapists go through the session room so the client's details sit beside the call.
  const onJoin = () => (userRole === 'therapist'
    ? navigate(`/session/${next.id}`)
    : window.open(getJoinUrl(next), '_blank', 'noopener'));

  return (
    <section aria-label="Next video call" className="flex flex-wrap items-center gap-4 rounded-2xl border border-primary/25 bg-primary/5 p-4 md:p-5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Video className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">Next video call</p>
        <p className="text-sm font-medium text-foreground">{format(start, 'EEE d MMM · h:mm a')}</p>
        <p className="text-xs text-muted-foreground">
          {canJoin ? 'Your private video room is open. No app or account needed.'
            : opensIn < 60 ? `The join button opens in ${opensIn} min (10 minutes before the start).`
            : 'The join button opens 10 minutes before the start.'}
        </p>
      </div>
      <Button disabled={!canJoin} onClick={onJoin} className="rounded-full">
        Join video call
      </Button>
    </section>
  );
}
