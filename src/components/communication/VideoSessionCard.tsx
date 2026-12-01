import { isPast, isFuture, addMinutes } from 'date-fns';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { Video, Calendar, Clock, ExternalLink, X } from 'lucide-react';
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
}

export function VideoSessionCard({
  session,
  onJoin,
  onCancel,
  showCancelButton = true,
}: VideoSessionCardProps) {
  const { t } = useTranslation('communication');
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
    if (isUpcoming) {
      return <Badge variant="outline">{t('videoSessionCard.upcoming')}</Badge>;
    }
    return <Badge variant="secondary">{t('videoSessionCard.expired')}</Badge>;
  };

  return (
    <Card className={canJoin ? 'border-green-500/50 bg-green-500/5' : ''}>
      <CardContent className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <Video className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{t('videoSessionCard.videoSession')}</span>
                {getStatusBadge()}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(sessionDate, 'EEE, MMM d, yyyy')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {format(sessionDate, 'h:mm a')} {t('videoSessionCard.durationMinutes', { count: session.duration_minutes })}
                </span>
              </div>
              {isUpcoming && session.status === 'scheduled' && (
                <p className="text-xs text-muted-foreground">
                  {t('videoSessionCard.startsIn', { time: formatDistanceToNow(sessionDate, { addSuffix: true }) })}
                </p>
              )}
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <ExternalLink className="h-3 w-3 shrink-0" />
                {session.join_url
                  ? t('videoSessionCard.zoomReady')
                  : t('videoSessionCard.jitsiNote')}
              </p>
              {session.notes && (
                <p className="text-sm text-muted-foreground mt-2">
                  {session.notes}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canJoin && (
              <Button
                size="sm"
                onClick={() => onJoin(session)}
                className="gap-1"
              >
                <ExternalLink className="h-4 w-4" />
                {t('videoSessionCard.joinInBrowser')}
              </Button>
            )}
            {session.status === 'scheduled' && isUpcoming && (
              <AddToCalendarMenu
                session={{
                  id: session.id,
                  start: sessionDate,
                  durationMinutes: session.duration_minutes,
                  joinPageUrl: `${window.location.origin}/session/${session.id}`,
                }}
              />
            )}
            {showCancelButton &&
              session.status === 'scheduled' &&
              isUpcoming &&
              onCancel && (
                <div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="ghost">
                        <X className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t('videoSessionCard.cancelSessionTitle')}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {t('videoSessionCard.cancelSessionDescription')}
                        </AlertDialogDescription>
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
                </div>
              )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
