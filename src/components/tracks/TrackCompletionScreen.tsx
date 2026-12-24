import { useReading } from '@/hooks/useReading';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2, RotateCcw, ArrowRight, Users, Calendar, Clock, Award } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { getRelatedCircleTopics, getCircleTopicLabel } from '@/lib/trackCircleMapping';
import { useTranslation } from 'react-i18next';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

interface Track {
  id: string;
  name: string;
  description?: string;
}

interface Circle {
  id: string;
  title: string;
  topic: string;
  day_of_week: number | null;
  start_time: string | null;
  circle_label: string | null;
  current_members: number;
  max_size: number | null;
}

interface TrackCompletionScreenProps {
  completedTrack: Track;
  recommendedTrack?: Track;
  onRepeatLater: () => void;
  onStartNext: (trackId: string) => void;
  onJoinCircle: () => void;
  onClose: () => void;
  /** True only when every lesson of the programme is genuinely complete. */
  allComplete?: boolean;
}

export function TrackCompletionScreen({
  completedTrack,
  recommendedTrack,
  onRepeatLater,
  onStartNext,
  onJoinCircle,
  onClose,
  allComplete = false,
}: TrackCompletionScreenProps) {
  const say = useSay();
  const { t } = useTranslation('tracks');
  const { read } = useReading();
  const [relatedCircle, setRelatedCircle] = useState<Circle | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchRelatedCircle = async () => {
    try {
      const relatedTopics = getRelatedCircleTopics(completedTrack.name);
      
      if (relatedTopics.length > 0) {
        // circles_public inherits the base circles table's RLS, which has
        // no policy letting a non-member see a circle at all — this RPC
        // is a SECURITY DEFINER function exposing the same safe columns
        // regardless of membership. RPC results don't support the query
        // builder's .in()/.limit(), so that filtering happens client-side.
        const { data: allCircles } = await (supabase.rpc as any)('get_discoverable_circles');
        const circles = ((allCircles ?? []) as Omit<Circle, 'current_members'>[])
          .filter((c) => relatedTopics.includes(c.topic))
          .slice(0, 1);

        if (circles && circles.length > 0) {
          // Get member count
          const { count } = await supabase
            .from('circle_members')
            .select('*', { count: 'exact', head: true })
            .eq('circle_id', circles[0].id)
            .eq('status', 'active');

          setRelatedCircle({
            ...circles[0],
            current_members: count || 0,
          });
        }
      }
    } catch (error) {
      console.error('Error fetching related circle:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited calls resolve, not synchronously in the effect
    fetchRelatedCircle();
  }, [completedTrack.name]);

  const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

  const formatCircleTime = (circle: Circle) => {
    if (circle.day_of_week === null || !circle.start_time) return null;

    const timeStr = new Date(`2000-01-01T${circle.start_time}`).toLocaleTimeString(dateLanguage(), {
      hour: 'numeric',
      minute: '2-digit',
    });

    return t('trackCompletionScreen.circleTime', {
      day: t(`trackCompletionScreen.days.${dayKeys[circle.day_of_week]}`),
      time: timeStr,
    });
  };

  const spotsLeft = relatedCircle 
    ? (relatedCircle.max_size || 10) - relatedCircle.current_members 
    : 0;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full animate-scale-in">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
          <CardTitle className="text-xl">{t('trackCompletionScreen.title')}</CardTitle>
          <p className="text-muted-foreground text-sm mt-2">
            {read(completedTrack.name)}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {allComplete && (
            <Button className="w-full gap-2" onClick={async () => {
              const { data: { user } } = await supabase.auth.getUser();
              let name = '';
              if (user) {
                const { data } = await supabase.from('profiles').select('nickname').eq('id', user.id).maybeSingle();
                name = (data as { nickname?: string } | null)?.nickname ?? '';
              }
              const { downloadCourseCertificate } = await import('@/lib/courseCertificate');
              downloadCourseCertificate({ name, course: completedTrack.name, completedOn: new Date(), say });
            }}>
              <Award className="h-4 w-4" aria-hidden="true" /> {say('Download your certificate')}
            </Button>
          )}
          <div className="p-4 bg-accent/30 rounded-lg text-center">
            <p className="text-sm text-foreground">
              {t('trackCompletionScreen.showingUpCounts')}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-medium text-muted-foreground">{t('trackCompletionScreen.whatNext')}</p>

            <Button
              variant="outline"
              className="w-full h-auto py-4 flex items-center gap-3 justify-start"
              onClick={onRepeatLater}
            >
              <RotateCcw className="h-5 w-5 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">{t('trackCompletionScreen.repeatLater')}</p>
                <p className="text-sm text-muted-foreground">{t('trackCompletionScreen.repeatLaterDesc')}</p>
              </div>
            </Button>

            {recommendedTrack && (
              <Button
                variant="outline"
                className="w-full h-auto py-4 flex items-center gap-3 justify-start hover:border-primary/30"
                onClick={() => onStartNext(recommendedTrack.id)}
              >
                <ArrowRight className="h-5 w-5 text-primary" />
                <div className="text-left">
                  <p className="font-medium">{t('trackCompletionScreen.startNext', { trackName: read(recommendedTrack.name) })}</p>
                  <p className="text-sm text-muted-foreground">{t('trackCompletionScreen.recommendedNextStep')}</p>
                </div>
              </Button>
            )}

            {/* Enhanced Circle Suggestion with related circle info */}
            {relatedCircle ? (
              <Button
                variant="outline"
                className="w-full h-auto py-4 flex items-center gap-3 justify-start border-primary/20 hover:border-primary/40 hover:bg-primary/5"
                onClick={onJoinCircle}
              >
                <Users className="h-5 w-5 text-primary" />
                <div className="text-left flex-1">
                  <p className="font-medium">{t('trackCompletionScreen.joinCircle', { circleName: relatedCircle.title })}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                    {relatedCircle.circle_label && (
                      <span className="px-1.5 py-0.5 rounded bg-muted">
                        {t('trackCompletionScreen.circleLabel', { label: relatedCircle.circle_label })}
                      </span>
                    )}
                    {formatCircleTime(relatedCircle) && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatCircleTime(relatedCircle)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-primary mt-1">
                    {spotsLeft > 0 ? t('trackCompletionScreen.spotsAvailable', { count: spotsLeft }) : t('trackCompletionScreen.joinWaitlist')}
                  </p>
                </div>
              </Button>
            ) : !loading && (
              <Button
                variant="ghost"
                className="w-full h-auto py-4 flex items-center gap-3 justify-start"
                onClick={onJoinCircle}
              >
                <Users className="h-5 w-5 text-muted-foreground" />
                <div className="text-left">
                  <p className="font-medium">{t('trackCompletionScreen.joinRelatedCircle')}</p>
                  <p className="text-sm text-muted-foreground">{t('trackCompletionScreen.connectWithOthers')}</p>
                </div>
              </Button>
            )}
          </div>

          <Button variant="ghost" className="w-full" onClick={onClose}>
            {t('trackCompletionScreen.returnToDashboard')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
