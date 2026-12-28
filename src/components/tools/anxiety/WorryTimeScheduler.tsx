import { notifySaved } from '@/lib/notifySaved';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { riseIn } from '@/lib/motion';
import { Clock, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { useEntryIdHighlight } from '@/hooks/useEntryIdHighlight';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { useSay } from '@/i18n/plain';
import { StuckIdeas } from '@/components/tools/StuckIdeas';

type WorryEntry = {
  id: string;
  created_at: string;
  worry: string;
  scheduled_time: string;
  processed: boolean;
  resolution?: string;
};

type RevisitOption = 'in1Hour' | 'in2Hours' | 'thisEvening' | 'tomorrowMorning';

/** Turns a revisit choice into a concrete future Date, computed from now. */
function resolveRevisitTime(option: RevisitOption, now: Date): Date {
  const result = new Date(now);
  switch (option) {
    case 'in1Hour':
      result.setHours(result.getHours() + 1);
      return result;
    case 'in2Hours':
      result.setHours(result.getHours() + 2);
      return result;
    case 'thisEvening': {
      result.setHours(18, 0, 0, 0);
      if (result <= now) result.setDate(result.getDate() + 1);
      return result;
    }
    case 'tomorrowMorning': {
      result.setDate(result.getDate() + 1);
      result.setHours(9, 0, 0, 0);
      return result;
    }
  }
}

const REVISIT_OPTIONS: RevisitOption[] = ['in1Hour', 'in2Hours', 'thisEvening', 'tomorrowMorning'];

export function WorryTimeScheduler() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newWorry, setNewWorry] = useState('');
  const [isAddingWorry, setIsAddingWorry] = useState(false);
  const [revisitOption, setRevisitOption] = useState<RevisitOption>('in2Hours');
  const [processingWorry, setProcessingWorry] = useState<WorryEntry | null>(null);
  const [resolution, setResolution] = useState('');
  const { register, tryHighlight } = useEntryIdHighlight();

  // Fetch worry entries
  const { data: worries = [], isLoading } = useQuery({
    queryKey: ['worry-entries', user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('tool_type', 'worry_scheduler')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return data.map(entry => ({
        id: entry.id,
        created_at: entry.created_at,
        ...(entry.entry_data as any)
      })) as WorryEntry[];
    },
    enabled: !!user
  });

  useEffect(() => {
    tryHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worries]);

  // Add worry mutation
  const addWorry = useMutation({
    mutationFn: async ({ worry, revisit }: { worry: string; revisit: RevisitOption }) => {
      if (!user) throw new Error('Must be logged in');

      const scheduledTime = resolveRevisitTime(revisit, new Date());

      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'worry_scheduler',
        entryData: {
          worry,
          scheduled_time: scheduledTime.toISOString(),
          processed: false
        }
      });

      if (error) throw error;
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: worry.trim(), source_type: 'tool_entry' }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worry-entries'] });
      setNewWorry('');
      setIsAddingWorry(false);
      setRevisitOption('in2Hours');
      notifySaved(t('worryTimeScheduler.worryParked'));
    },
    onError: (error: Error) => {
      toast({ title: t('worryTimeScheduler.toastSaveFailedTitle'), description: error.message, variant: 'destructive' });
    }
  });

  // Process worry mutation
  const processWorry = useMutation({
    mutationFn: async ({ id, resolution }: { id: string; resolution: string }) => {
      if (!user) throw new Error('Must be logged in');

      const entry = worries.find(w => w.id === id);
      if (!entry) throw new Error('Entry not found');

      const { error } = await supabase
        .from('user_tool_entries')
        .update({
          entry_data: {
            ...entry,
            processed: true,
            resolution
          },
          completed_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (error) throw error;
      if (resolution.trim()) {
        import('@/lib/memory').then(({ rememberFromText }) =>
          rememberFromText({ text: `${entry.worry} — decided: ${resolution.trim()}`, source_type: 'tool_entry' })
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worry-entries'] });
      setProcessingWorry(null);
      setResolution('');
      notifySaved(t('worryTimeScheduler.worryProcessed'));
    },
    onError: (error: Error) => {
      toast({ title: t('worryTimeScheduler.toastSaveFailedTitle'), description: error.message, variant: 'destructive' });
    }
  });

  // Delete worry mutation
  const deleteWorry = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('user_tool_entries')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worry-entries'] });
    },
    onError: (error: Error) => {
      toast({ title: t('worryTimeScheduler.toastSaveFailedTitle'), description: error.message, variant: 'destructive' });
    }
  });

  const pendingWorries = worries.filter(w => !w.processed);
  const processedWorries = worries.filter(w => w.processed);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="w-5 h-5" />
          {t('worryTimeScheduler.title')}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t('worryTimeScheduler.description')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard foldSummary howTo={{
          summary: t('worryTimeScheduler.howToSummary'),
          steps: t('worryTimeScheduler.howToSteps', { returnObjects: true }) as string[],
        }} />
        {/* Add new worry */}
        {isAddingWorry ? (
          <div className="space-y-2">
            <Textarea
              placeholder={t('worryTimeScheduler.worryPlaceholder')}
              value={newWorry}
              onChange={(e) => setNewWorry(e.target.value)}
              className="resize-none"
              rows={2}
            />
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">{t('worryTimeScheduler.revisitLabel')}</p>
              <div className="flex flex-wrap gap-1.5">
                {REVISIT_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRevisitOption(option)}
                    className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                      revisitOption === option
                        ? 'border-primary bg-primary/10 text-primary font-medium'
                        : 'border-border text-muted-foreground hover:border-primary/40'
                    }`}
                  >
                    {t(`worryTimeScheduler.revisitOption.${option}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => addWorry.mutate({ worry: newWorry, revisit: revisitOption })}
                disabled={!newWorry.trim() || addWorry.isPending}
              >
                {t('worryTimeScheduler.parkWorryBtn')}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                // Back keeps what was typed, so reopening picks up where they left off.
                onClick={() => setIsAddingWorry(false)}
              >
                {t('common.back', 'Back')}
              </Button>
            </div>
          </div>
        ) : (
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => setIsAddingWorry(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('worryTimeScheduler.addWorry')}
          </Button>
        )}

        {/* Pending worries */}
        {pendingWorries.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              {t('worryTimeScheduler.pendingCount', { count: pendingWorries.length })}
            </h4>
            {pendingWorries.map((worry) => {
              const revisitTime = new Date(worry.scheduled_time);
              const isEarly = revisitTime > new Date();
              return (
              <motion.div
                key={worry.id}
                ref={register(worry.id)}
                {...riseIn}
                className="p-3 rounded-lg border border-border bg-muted/30 flex items-start justify-between gap-2"
              >
                <div className="flex-1">
                  <p className="text-sm">{worry.worry}</p>
                  {worry.created_at && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {t('worryTimeScheduler.addedOn', { date: format(new Date(worry.created_at), 'MMM d, h:mm a') })}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {t('worryTimeScheduler.revisitAt', { date: format(revisitTime, 'MMM d, h:mm a') })}
                  </p>
                  {isEarly && (
                    <p className="text-[11px] text-amber-600 mt-0.5">
                      {t('worryTimeScheduler.notUntil', { date: format(revisitTime, 'MMM d, h:mm a') })}
                    </p>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => setProcessingWorry(worry)}
                  >
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive"
                    onClick={() => deleteWorry.mutate(worry.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
              );
            })}
          </div>
        )}

        {/* Processed worries */}
        {processedWorries.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2 text-green-600">
              <CheckCircle className="w-4 h-4" />
              {t('worryTimeScheduler.processedCount', { count: processedWorries.length })}
            </h4>
            {processedWorries.slice(0, 3).map((worry) => (
              <div
                key={worry.id}
                ref={register(worry.id)}
                className="p-3 rounded-lg border border-green-500/20 bg-green-500/5"
              >
                <p className="text-sm line-through text-muted-foreground">{worry.worry}</p>
                {worry.resolution && (
                  <p className="text-xs text-green-600 mt-1">→ {worry.resolution}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Process worry dialog */}
        <Dialog open={!!processingWorry} onOpenChange={() => setProcessingWorry(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t('worryTimeScheduler.processTitle')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm">{processingWorry?.worry}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {t('worryTimeScheduler.whatDecided')}
                </label>
                <Textarea
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  placeholder={t('worryTimeScheduler.processPlaceholder')}
                  rows={3}
                />
                <StuckIdeas answer={resolution} question="What can you do about it?" about={processingWorry?.worry ?? ''} onUse={setResolution} />
              </div>
              {processingWorry && resolution.trim() && (
                <div className="flex justify-center">
                  <SaveAsMomentButton text={say('{{worry}} — decided: {{resolution}}', { worry: processingWorry.worry, resolution: resolution.trim() })} />
                </div>
              )}
              <Button
                className="w-full"
                onClick={() => processingWorry && processWorry.mutate({ 
                  id: processingWorry.id, 
                  resolution 
                })}
                disabled={processWorry.isPending}
              >
                {t('worryTimeScheduler.markProcessed')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
