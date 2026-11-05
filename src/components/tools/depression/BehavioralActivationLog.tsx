import { notifySaved } from '@/lib/notifySaved';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Plus, Star, Check, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

type ActivityEntry = {
  id: string;
  activity: string;
  pleasure: number;
  mastery: number;
  completed: boolean;
  created_at: string;
};

export function BehavioralActivationLog() {
  const { t } = useTranslation('tools');
  const SUGGESTED_ACTIVITIES = t('behavioralActivation.suggestedActivitiesList', { returnObjects: true }) as string[];
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newActivity, setNewActivity] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [ratingActivity, setRatingActivity] = useState<ActivityEntry | null>(null);
  const [pleasure, setPleasure] = useState(5);
  const [mastery, setMastery] = useState(5);

  // Fetch activities
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['activation-log', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('tool_type', 'behavioral_activation')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      
      return data.map(entry => ({
        id: entry.id,
        created_at: entry.created_at,
        ...(entry.entry_data as any)
      })) as ActivityEntry[];
    },
    enabled: !!user
  });

  // Add activity mutation
  const addActivity = useMutation({
    mutationFn: async (activity: string) => {
      if (!user) throw new Error('Must be logged in');
      
      const { error } = await supabase
        .from('user_tool_entries')
        .insert({
          user_id: user.id,
          tool_type: 'behavioral_activation',
          entry_data: {
            activity,
            pleasure: 0,
            mastery: 0,
            completed: false
          }
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activation-log'] });
      setNewActivity('');
      setIsAdding(false);
      notifySaved(t('behavioralActivation.activityAdded'));
    },
    onError: (error: Error) => {
      toast({ title: t('behavioralActivation.toastSaveFailedTitle'), description: error.message, variant: 'destructive' });
    }
  });

  // Complete activity mutation
  const completeActivity = useMutation({
    mutationFn: async ({ id, pleasure, mastery }: { id: string; pleasure: number; mastery: number }) => {
      const entry = activities.find(a => a.id === id);
      if (!entry) throw new Error('Entry not found');
      
      const { error } = await supabase
        .from('user_tool_entries')
        .update({
          entry_data: {
            ...entry,
            pleasure,
            mastery,
            completed: true
          }
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: (_data, { pleasure, mastery }) => {
      queryClient.invalidateQueries({ queryKey: ['activation-log'] });
      if (ratingActivity) {
        import('@/lib/memory').then(({ rememberFromText }) =>
          rememberFromText({ text: `Did: ${ratingActivity.activity} — pleasure ${pleasure}/10, sense of achievement ${mastery}/10`, source_type: 'tool_entry' })
        );
      }
      setRatingActivity(null);
      notifySaved(t('behavioralActivation.niceWork'));
    },
    onError: (error: Error) => {
      toast({ title: t('behavioralActivation.toastSaveFailedTitle'), description: error.message, variant: 'destructive' });
    }
  });

  const pendingActivities = activities.filter(a => !a.completed);
  const completedActivities = activities.filter(a => a.completed);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="w-5 h-5" />
          {t('behavioralActivation.cardTitle')}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t('behavioralActivation.cardDescription')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard howTo={{
          summary: t('behavioralActivation.howToSummary'),
          steps: t('behavioralActivation.howToSteps', { returnObjects: true }) as string[],
        }} />
        {/* Add activity */}
        {isAdding ? (
          <div className="space-y-3 p-3 bg-muted/30 rounded-lg">
            <p className="text-xs text-muted-foreground mb-2">{t('behavioralActivation.quickPicksLabel')}</p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_ACTIVITIES.map(activity => (
                <Badge
                  key={activity}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary/10 text-xs"
                  onClick={() => addActivity.mutate(activity)}
                >
                  {activity}
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder={t('behavioralActivation.activityPlaceholder')}
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                className="text-sm"
              />
              <Button 
                size="sm"
                disabled={!newActivity.trim() || addActivity.isPending}
                onClick={() => addActivity.mutate(newActivity)}
              >
                {t('behavioralActivation.addBtn')}
              </Button>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="w-full"
              onClick={() => setIsAdding(false)}
            >
              {t('common.cancel')}
            </Button>
          </div>
        ) : (
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('behavioralActivation.planActivityBtn')}
          </Button>
        )}

        {/* Pending activities */}
        {pendingActivities.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">{t('behavioralActivation.plannedActivitiesHeading')}</h4>
            {pendingActivities.map((activity) => (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between p-3 rounded-lg border border-border"
              >
                <div>
                  <p className="text-sm font-medium">{activity.activity}</p>
                  <p className="text-xs text-muted-foreground">
                    {t('behavioralActivation.addedOn', { date: format(new Date(activity.created_at), 'MMM d') })}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    setRatingActivity(activity);
                    setPleasure(5);
                    setMastery(5);
                  }}
                >
                  <Check className="w-4 h-4 mr-1" />
                  {t('behavioralActivation.doneBtn')}
                </Button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Completed activities */}
        {completedActivities.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-green-600 flex items-center gap-2">
              <Check className="w-4 h-4" />
              {t('behavioralActivation.completedCount', { count: completedActivities.length })}
            </h4>
            {completedActivities.slice(0, 5).map((activity) => (
              <div
                key={activity.id}
                className="p-3 rounded-lg border border-green-500/20 bg-green-500/5"
              >
                <p className="text-sm">{activity.activity}</p>
                <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                  <span>{t('behavioralActivation.pleasureScore', { score: activity.pleasure })}</span>
                  <span>{t('behavioralActivation.masteryScore', { score: activity.mastery })}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Rating modal */}
        {ratingActivity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
            onClick={() => setRatingActivity(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-card border border-border rounded-xl p-6 max-w-sm w-full space-y-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <h3 className="font-medium">{t('behavioralActivation.rateActivityHeading', { activity: ratingActivity.activity })}</h3>
                <p className="text-sm text-muted-foreground">{t('behavioralActivation.howDidItGo')}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{t('behavioralActivation.pleasureRating')}</span>
                    <span className="text-muted-foreground">{pleasure}/10</span>
                  </div>
                  <Slider
                    value={[pleasure]}
                    min={1}
                    max={10}
                    step={1}
                    onValueChange={([v]) => setPleasure(v)}
                    aria-label={t('behavioralActivation.pleasureRating')}
                  />
                  <p className="text-xs text-muted-foreground mt-1">{t('behavioralActivation.pleasureHint')}</p>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{t('behavioralActivation.masteryRating')}</span>
                    <span className="text-muted-foreground">{mastery}/10</span>
                  </div>
                  <Slider
                    value={[mastery]}
                    min={1}
                    max={10}
                    step={1}
                    onValueChange={([v]) => setMastery(v)}
                    aria-label={t('behavioralActivation.masteryRating')}
                  />
                  <p className="text-xs text-muted-foreground mt-1">{t('behavioralActivation.masteryHint')}</p>
                </div>
              </div>

              <Button
                className="w-full"
                onClick={() => completeActivity.mutate({
                  id: ratingActivity.id,
                  pleasure,
                  mastery
                })}
                disabled={completeActivity.isPending}
              >
                {t('common.save')}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
