import { isPast, isFuture, addMinutes } from 'date-fns';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Video, Calendar, Clock, ExternalLink, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { VideoSession } from '@/hooks/useVideoSessions';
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
      return <Badge variant="destructive">Cancelled</Badge>;
    }
    if (session.status === 'completed') {
      return <Badge variant="secondary">Completed</Badge>;
    }
    if (isLive || session.status === 'active') {
      return (
        <Badge className="bg-primary hover:bg-primary/90">
          {isUpcoming ? 'Starting soon' : 'Live Now'}
        </Badge>
      );
    }
    if (isUpcoming) {
      return <Badge variant="outline">Upcoming</Badge>;
    }
    return <Badge variant="secondary">Expired</Badge>;
  };

  return (
    <Card className={canJoin ? 'border-green-500/50 bg-green-500/5' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <Video className="h-5 w-5 text-primary" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">Video Session</span>
                {getStatusBadge()}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(sessionDate, 'EEE, MMM d, yyyy')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {format(sessionDate, 'h:mm a')} ({session.duration_minutes} min)
                </span>
              </div>
              {isUpcoming && session.status === 'scheduled' && (
                <p className="text-xs text-muted-foreground">
                  Starts {formatDistanceToNow(sessionDate, { addSuffix: true })}
                </p>
              )}
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <ExternalLink className="h-3 w-3 shrink-0" />
                {session.join_url
                  ? 'Zoom meeting link is ready'
                  : 'Session takes place in your browser via Jitsi Meet. no app required'}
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
                Join in Browser
              </Button>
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
                        <AlertDialogTitle>Cancel Session?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to cancel this video session? This
                          action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep Session</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => onCancel(session.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Cancel Session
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
