import { useState, useEffect } from 'react';
import { Users, Clock, LogOut, ChevronRight } from 'lucide-react';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Circle {
  id: string;
  title: string;
  topic: string;
  schedule_text: string | null;
  status: 'active' | 'waitlist';
}

interface CircleMembershipsProps {
  userId: string;
}

export function CircleMemberships({ userId }: CircleMembershipsProps) {
  const { t } = useTranslation(['settings', 'common']);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [leaving, setLeaving] = useState(false);
  const { toast } = useToast();

  const fetchCircles = async () => {
    // Circle details come from get_discoverable_circles(), which leaves out
    // who moderates a circle; members cannot read the circles table itself.
    const [{ data, error }, { data: circleRows, error: circleError }] = await Promise.all([
      supabase
        .from('circle_members')
        .select('status, circle_id')
        .eq('user_id', userId)
        .in('status', ['active', 'waitlist']),
      supabase.rpc('get_discoverable_circles'),
    ]);

    if (!error && !circleError && data) {
      const byId = new Map((circleRows ?? []).map((c) => [c.id, c]));
      const formatted = data.flatMap((item) => {
        const circle = byId.get(item.circle_id);
        return circle
          ? [{ id: circle.id, title: circle.title, topic: circle.topic, schedule_text: circle.schedule_text, status: item.status as 'active' | 'waitlist' }]
          : [];
      });
      setCircles(formatted);
    }
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchCircles();
  }, [userId]);

  const handleLeaveCircle = async () => {
    if (!selectedCircle) return;

    setLeaving(true);
    const { error } = await supabase
      .from('circle_members')
      .delete()
      .eq('user_id', userId)
      .eq('circle_id', selectedCircle.id);

    if (error) {
      toast({
        title: t('circleMemberships.toasts.errorTitle'),
        description: t('circleMemberships.toasts.leaveFailed'),
        variant: 'destructive',
      });
    } else {
      toast({
        title: t('circleMemberships.toasts.leftTitle'),
        description: t('circleMemberships.toasts.leftDescription', { title: selectedCircle.title }),
      });
      fetchCircles();
    }

    setLeaving(false);
    setLeaveDialogOpen(false);
    setSelectedCircle(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          {t('circleMemberships.title')}
        </CardTitle>
        <CardDescription>
          {t('circleMemberships.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="text-sm text-muted-foreground animate-pulse">{t('circleMemberships.loading')}</div>
        ) : circles.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground mb-4">
              {t('circleMemberships.emptyState')}
            </p>
            <Link to="/circles">
              <Button variant="outline" size="sm">
                {t('circleMemberships.browseCircles')}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {circles.map((circle) => (
                <div
                  key={circle.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{circle.title}</span>
                      {circle.status === 'waitlist' && (
                        <Badge variant="secondary" className="text-xs">{t('circleMemberships.waitlistBadge')}</Badge>
                      )}
                    </div>
                    {circle.schedule_text && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {circle.schedule_text}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      setSelectedCircle(circle);
                      setLeaveDialogOpen(true);
                    }}
                    aria-label={t('circleMemberships.leaveCircleAria', { title: circle.title })}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link to="/circles">
                <Button variant="outline" size="sm" className="w-full">
                  {t('circleMemberships.browseMoreCircles')}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </>
        )}

        <Dialog open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('circleMemberships.leaveDialog.title')}</DialogTitle>
              <DialogDescription>
                {t('circleMemberships.leaveDialog.description', { title: selectedCircle?.title ?? '' })}
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setLeaveDialogOpen(false)}>
                {t('common:actions.cancel')}
              </Button>
              <Button
                variant="destructive"
                onClick={handleLeaveCircle}
                disabled={leaving}
              >
                {leaving ? t('circleMemberships.leaveDialog.leaving') : t('circleMemberships.leaveDialog.confirm')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
