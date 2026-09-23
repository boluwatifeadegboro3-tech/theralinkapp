import { memo } from 'react';
import { ExternalLink, LogOut, Calendar, Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Circle, CircleMember } from './types';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

interface MyCirclesSectionProps {
  memberships: CircleMember[];
  circles: Circle[];
  meetingLinks: Record<string, string | null>;
  loading: boolean;
  onLeave: (circleId: string) => void;
}

function translatedDayPlural(t: TFunction, dayOfWeek: number): string {
  const day = t(`days.${DAY_KEYS[dayOfWeek]}`, DAY_NAMES[dayOfWeek]);
  return t('myCirclesSection.dayPlural', '{{day}}s', { day });
}

function formatSchedule(circle: Circle, t: TFunction, userTimezone?: string): string {
  if (circle.schedule_text) return circle.schedule_text;
  const parts: string[] = [];
  if (circle.day_of_week !== null && circle.day_of_week !== undefined) {
    parts.push(translatedDayPlural(t, circle.day_of_week));
  }
  if (circle.start_time) {
    try {
      const [h, m] = circle.start_time.split(':');
      const d = new Date();
      d.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);
      parts.push(
        d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) +
          (circle.timezone ? ` ${circle.timezone}` : '')
      );
    } catch {
      parts.push(circle.start_time);
    }
  }
  return parts.join(' · ') || t('myCirclesSection.scheduleTBC', 'Schedule TBC');
}

export const MyCirclesSection = memo(function MyCirclesSection({
  memberships,
  circles,
  meetingLinks,
  loading,
  onLeave,
}: MyCirclesSectionProps) {
  const { t } = useTranslation('circles');
  const activeMembers = memberships.filter(m => m.status === 'active');
  if (activeMembers.length === 0) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wide">{t('myCirclesSection.heading', 'My Circle')}</h2>
      </div>

      <div className="space-y-3">
        {activeMembers.map(membership => {
          const circle = circles.find(c => c.id === membership.circle_id);
          if (!circle) return null;
          const meetingLink = meetingLinks[circle.id] ?? null;
          const schedule = formatSchedule(circle, t);
          const displayName = `${circle.title}${circle.circle_label ? ` ${circle.circle_label}` : ''}`;

          return (
            <Card
              key={membership.id}
              className="border-primary/30 bg-primary/5 shadow-sm"
            >
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-foreground text-sm truncate">{displayName}</h3>
                      <Badge variant="secondary" className="text-xs bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/20">
                        {t('myCirclesSection.activeMember', 'Active Member')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                      {circle.day_of_week !== null && circle.day_of_week !== undefined && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {translatedDayPlural(t, circle.day_of_week)}
                        </span>
                      )}
                      {circle.start_time && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {schedule}
                        </span>
                      )}
                      {!circle.start_time && !circle.day_of_week && schedule && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {schedule}
                        </span>
                      )}
                    </div>
                    {circle.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{circle.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {meetingLink ? (
                      <Button
                        size="sm"
                        variant="default"
                        className="h-8 text-xs gap-1"
                        asChild
                      >
                        <a href={meetingLink} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="w-3 h-3" />
                          {t('myCirclesSection.joinSession', 'Join Session')}
                        </a>
                      </Button>
                    ) : (
                      <Button size="sm" variant="outline" className="h-8 text-xs" disabled>
                        {t('myCirclesSection.noLinkYet', 'No link yet')}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 text-xs text-muted-foreground hover:text-destructive gap-1"
                      disabled={loading}
                      onClick={() => onLeave(circle.id)}
                    >
                      <LogOut className="w-3 h-3" />
                      {t('myCirclesSection.leave', 'Leave')}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
});
