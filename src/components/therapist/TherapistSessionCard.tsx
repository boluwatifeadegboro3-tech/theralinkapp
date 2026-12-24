import { useSay } from '@/i18n/plain';
import { useState } from 'react';
import { addMinutes, isFuture, isPast } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { MoreHorizontal } from 'lucide-react';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { downloadSessionIcs, googleCalendarUrl } from '@/lib/calendarInvite';
import type { VideoSession } from '@/hooks/useVideoSessions';

interface TherapistSessionCardProps {
  session: VideoSession;
  clientName: string;
  onJoin: (session: VideoSession) => void;
  onCancel?: (sessionId: string) => void;
  onOpenBrief?: () => void;
  /** Extra actions under the card (for example Mark complete on past sessions). */
  children?: React.ReactNode;
}

/**
 * One session in the therapist's Sessions list: the time large on the left,
 * the client and a short status, then Brief / Join and a menu holding Add to
 * calendar and Cancel, so cancelling is never one stray tap away.
 */
export function TherapistSessionCard({ session, clientName, onJoin, onCancel, onOpenBrief, children }: TherapistSessionCardProps) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const start = new Date(session.scheduled_for);
  const end = addMinutes(start, session.duration_minutes || 50);
  const joinOpens = addMinutes(start, -10);
  const scheduled = session.status === 'scheduled';
  const canJoin = (scheduled && isPast(joinOpens) && isFuture(end)) || session.status === 'active';
  const upcoming = isFuture(start) && scheduled;
  const statusChip =
    session.status === 'cancelled' ? t('therapistSessionCard.cancelled', 'Cancelled')
    : session.status === 'completed' ? t('therapistSessionCard.completed', 'Completed')
    : String(session.status) === 'no_show' ? t('therapistSessionCard.noShow', 'No-show')
    : canJoin ? (isFuture(start) ? t('therapistSessionCard.startingSoon', 'Starting soon') : t('therapistSessionCard.liveNow', 'Live now'))
    : upcoming ? t('therapistSessionCard.startsIn', 'Starts {{when}}', { when: formatDistanceToNow(start, { addSuffix: true }) })
    : null;
  const calendarSession = {
    say,
    id: session.id,
    start,
    durationMinutes: session.duration_minutes,
    joinPageUrl: `${window.location.origin}/session/${session.id}`,
  };

  return (
    <div className="rounded-3xl border border-card-border bg-card p-4 sm:p-5">
      <div className="flex gap-4">
        <div className="w-[4.75rem] shrink-0 border-r border-border/60 pr-3">
          <p className="whitespace-nowrap font-display text-[22px] font-light leading-none text-foreground">{format(start, 'HH:mm')}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">{t('therapistSessionCard.minutes', '{{count}} min', { count: session.duration_minutes || 50 })}</p>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-semibold text-foreground">{clientName}</p>
          <p className="text-[13px] text-muted-foreground">{t('therapistSessionCard.video', 'Video')}</p>
          {statusChip && (
            <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${canJoin ? 'bg-forest text-forest-foreground' : session.status === 'cancelled' || String(session.status) === 'no_show' ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
              {statusChip}
            </span>
          )}
        </div>
      </div>

      {(upcoming || canJoin) && (
        <>
          <div className="mt-4 flex gap-2">
            {onOpenBrief && (
              <Button variant="outline" className="h-11 flex-1 rounded-full" onClick={onOpenBrief}>
                {t('therapistSessionCard.brief', 'Brief')}
              </Button>
            )}
            <Button className="h-11 flex-1 rounded-full" disabled={!canJoin} onClick={() => onJoin(session)}>
              {t('therapistSessionCard.join', 'Join video')}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-11 w-11 shrink-0 rounded-full p-0" aria-label={t('therapistSessionCard.moreActions', 'More actions for this session')}>
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <a href={googleCalendarUrl(calendarSession)} target="_blank" rel="noopener noreferrer">{t('therapistSessionCard.addGoogle', 'Add to Google Calendar')}</a>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => downloadSessionIcs(calendarSession)}>
                  {t('therapistSessionCard.addOther', 'Add to Apple, Outlook or other')}
                </DropdownMenuItem>
                {onCancel && upcoming && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setConfirmCancel(true)}>
                      {t('therapistSessionCard.cancelSession', 'Cancel session')}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="mt-2.5 text-center text-xs text-muted-foreground">
            {t('therapistSessionCard.joinNote', 'Join opens 10 minutes before · Works in the browser, no app needed')}
          </p>
        </>
      )}
      {children}

      <AlertDialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('therapistSessionCard.cancelTitle', 'Cancel this session?')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('therapistSessionCard.cancelDescription', '{{name}} will be told the session is cancelled.', { name: clientName })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('therapistSessionCard.keep', 'Keep session')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onCancel?.(session.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('therapistSessionCard.cancelSession', 'Cancel session')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
