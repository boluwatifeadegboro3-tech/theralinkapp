import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, CheckCircle2, AlertTriangle, BookOpen, UserPlus, Flag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from '@/lib/dateFormat';
interface TimelineEvent {
  id: string;
  type: 'joined' | 'track_started' | 'track_completed' | 'module_completed' | 'risk_flag' | 'milestone';
  title: string;
  date: Date;
  details?: string;
}

interface ClientTimelineProps {
  events: TimelineEvent[];
}

export const ClientTimeline = ({ events }: ClientTimelineProps) => {
  const { t } = useTranslation('therapist');
  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 10);
  }, [events]);

  const getEventIcon = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'joined':
        return <UserPlus className="h-4 w-4" />;
      case 'track_started':
      case 'track_completed':
        return <BookOpen className="h-4 w-4" />;
      case 'module_completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'risk_flag':
        return <AlertTriangle className="h-4 w-4" />;
      case 'milestone':
        return <Flag className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getEventColor = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'joined':
        return 'bg-primary/10 text-primary border-primary/30';
      case 'track_completed':
      case 'module_completed':
      case 'milestone':
        return 'bg-success/10 text-success border-success/30';
      case 'risk_flag':
        return 'bg-destructive/10 text-destructive border-destructive/30';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  if (sortedEvents.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="h-5 w-5 text-primary" />
            {t('clientTimeline.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            {t('clientTimeline.noActivity')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Clock className="h-5 w-5 text-primary" />
          {t('clientTimeline.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
          
          <div className="space-y-4">
            {sortedEvents.map((event, index) => (
              <div key={event.id} className="relative flex items-start gap-4 pl-10">
                {/* Event icon */}
                <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center border ${getEventColor(event.type)}`}>
                  {getEventIcon(event.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm">{event.title}</p>
                      {event.details && (
                        <p className="text-xs text-muted-foreground mt-0.5">{event.details}</p>
                      )}
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0">
                      {format(event.date, 'MMM d')}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
