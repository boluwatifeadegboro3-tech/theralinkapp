import { isPast, isFuture, addMinutes } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VideoSession } from '@/hooks/useVideoSessions';
import { AddToCalendarMenu } from './AddToCalendarMenu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface VideoSessionCardProps {
  session: VideoSession;
  onJoin: (session: VideoSession) => void;
  onCancel?: (sessionId: string) => void;
  showCancelButton?: boolean;
  onReschedule?: () => void;
}

export function VideoSessionCard({
  session,
  onJoin,
  onCancel,
  showCancelButton = true,
  onReschedule,
}: VideoSessionCardProps) {
  const { t } = useTranslation('communication');
  const { t: td } = useTranslation('common');
  const sessionDate = new Date(session.scheduled_for);
  const endTime = addMinutes(sessionDate, session.duration_minutes);
  // The join link opens 10 minutes before the start time and stays open until the end.
  const joinWindowOpens = addMinutes(sessionDate, -10);
  const isLive =
    isPast(joinWindowOpens) && isFuture(endTime) && session.status === 'scheduled';
  const canJoin = isLive || session.status === 'active';
  const isUpcoming = isFuture(sessionDate);

  const getStatusBadge = () => {
    if (session.status === 'cancelled') {
      return <Badge variant="destructive">{t('videoSessionCard.cancelled')}</Badge>;
    }
    if (session.status === 'completed') {
      return <Badge variant="secondary">{t('videoSessionCard.completed')}</Badge>;
    }
    if (isLive || session.status === 'active') {
      return (
        <Badge className="bg-primary hover:bg-primary/90">
          {isUpcoming ? t('videoSessionCard.startingSoon') : t('videoSessionCard.liveNow')}
        </Badge>
      );
    }
    if (isUpcoming) return null;
    return <Badge variant="secondary">{t('videoSessionCard.expired')}</Badge>;
  };

  const canChange = session.status === 'scheduled' && isUpcoming;

  return (
    <Card className={canJoin ? 'border-primary/40 bg-primary/5' : ''}>
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10">
            <Video className="h-5 w-5 text-primary" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-foreground">{format(sessionDate, 'EEE d MMM, HH:mm')}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t('videoSessionCard.videoSession')} {t('videoSessionCard.durationMinutes', { count: session.duration_minutes })}
            </p>
            {session.notes && <p className="mt-2 text-sm text-muted-foreground">{session.notes}</p>}
          </div>
          {getStatusBadge()}
        </div>

        {(canJoin || canChange) && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            {canJoin && <Button size="sm" onClick={() => onJoin(session)}>{t('videoSessionCard.joinInBrowser')}</Button>}
            {canChange && (
              <AddToCalendarMenu
                session={{
                  id: session.id,
                  start: sessionDate,
                  durationMinutes: session.duration_minutes,
                  joinPageUrl: `${window.location.origin}/session/${session.id}`,
                }}
              />
            )}
          </div>
        )}
        {canChange && (onReschedule || (showCancelButton && onCancel)) && (
          <div className="flex flex-wrap items-center gap-x-6 border-t border-border/60 pt-2">
            {onReschedule && <Button size="sm" variant="ghost" className="px-0 hover:bg-transparent hover:underline" onClick={onReschedule}>{td('myTherapist.requestReschedule')}</Button>}
            {showCancelButton && onCancel && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" className="px-0 text-muted-foreground hover:bg-transparent hover:underline">{t('videoSessionCard.cancelSession')}</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('videoSessionCard.cancelSessionTitle')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('videoSessionCard.cancelSessionDescription')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('videoSessionCard.keepSession')}</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onCancel(session.id)}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {t('videoSessionCard.cancelSession')}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
