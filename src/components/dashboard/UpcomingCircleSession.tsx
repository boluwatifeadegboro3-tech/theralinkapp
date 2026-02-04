import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, Clock, Calendar, ExternalLink } from 'lucide-react';
import { FeatureInfo } from '@/components/ui/feature-info';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Circle {
  id: string;
  title: string;
  topic: string;
  day_of_week: number | null;
  start_time: string | null;
  timezone: string | null;
  circle_label: string | null;
}

export function UpcomingCircleSession() {
  const { t } = useTranslation('dashboard');
  const { user, profile } = useAuth();
  const [circle, setCircle] = useState<Circle | null>(null);
  const [meetingLink, setMeetingLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserCircle();
    }
  }, [user]);

  const fetchUserCircle = async () => {
    try {
      // Get user's active circle membership
      const { data: membership } = await supabase
        .from('circle_members')
        .select('circle_id')
        .eq('user_id', user!.id)
        .eq('status', 'active')
        .limit(1)
        .maybeSingle();

      if (membership) {
        // Fetch circle details from public view (excludes meeting_link)
        const { data: circleData } = await supabase
          .from('circles_public')
          .select('id, title, topic, day_of_week, start_time, timezone, circle_label')
          .eq('id', membership.circle_id)
          .single();

        if (circleData) {
          setCircle(circleData);
          
          // Fetch meeting link securely via database function
          const { data: linkData } = await supabase
            .rpc('get_circle_meeting_link', { _circle_id: membership.circle_id });
          
          setMeetingLink(linkData);
        }
      }
    } catch (error) {
      console.error('Error fetching circle:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;
  if (!circle) return null;

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const getNextSessionInfo = () => {
    if (circle.day_of_week === null || !circle.start_time) {
      return { text: 'Schedule TBD', isToday: false, daysUntil: null };
    }

    const now = new Date();
    const currentDay = now.getDay();
    let daysUntil = circle.day_of_week - currentDay;
    
    if (daysUntil < 0) daysUntil += 7;
    if (daysUntil === 0) {
      // Check if session already passed today
      const [hours, minutes] = circle.start_time.split(':').map(Number);
      const sessionTime = new Date();
      sessionTime.setHours(hours, minutes, 0, 0);
      
      if (now > sessionTime) {
        daysUntil = 7; // Next week
      }
    }

    const isToday = daysUntil === 0;
    const isTomorrow = daysUntil === 1;

    // Format time for display
    const timeStr = circle.start_time 
      ? new Date(`2000-01-01T${circle.start_time}`).toLocaleTimeString([], { 
          hour: 'numeric', 
          minute: '2-digit' 
        })
      : '';

    let text = '';
    if (isToday) {
      text = `Today at ${timeStr}`;
    } else if (isTomorrow) {
      text = `Tomorrow at ${timeStr}`;
    } else {
      text = `${dayNames[circle.day_of_week]} at ${timeStr}`;
    }

    return { text, isToday, daysUntil };
  };

  const sessionInfo = getNextSessionInfo();

  return (
    <Card className={`${sessionInfo.isToday ? 'border-primary/50 bg-primary/5' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-full ${sessionInfo.isToday ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
            <Users className="h-4 w-4" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium text-sm text-foreground truncate">
                {circle.title}
              </h4>
              <FeatureInfo info={t('featureInfo.upcomingSession')} />
              {circle.circle_label && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                  {circle.circle_label}
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
              {sessionInfo.isToday ? (
                <Clock className="h-3 w-3 text-primary" />
              ) : (
                <Calendar className="h-3 w-3" />
              )}
              <span className={sessionInfo.isToday ? 'text-primary font-medium' : ''}>
                {sessionInfo.text}
              </span>
              {sessionInfo.daysUntil !== null && sessionInfo.daysUntil > 1 && (
                <span className="text-muted-foreground">
                  ({sessionInfo.daysUntil} days)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {sessionInfo.isToday && meetingLink ? (
                <a href={meetingLink} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="hero" className="h-7 text-xs">
                    Join Session
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </Button>
                </a>
              ) : (
                <Link to="/circles">
                  <Button size="sm" variant="soft" className="h-7 text-xs">
                    View Circle
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
