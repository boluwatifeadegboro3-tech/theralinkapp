import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';

type WorryEntry = {
  id: string;
  worry: string;
  scheduled_time: string;
  processed: boolean;
  resolution?: string;
};

export function WorryTimeScheduler() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newWorry, setNewWorry] = useState('');
  const [isAddingWorry, setIsAddingWorry] = useState(false);
  const [processingWorry, setProcessingWorry] = useState<WorryEntry | null>(null);
  const [resolution, setResolution] = useState('');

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
        ...(entry.entry_data as any)
      })) as WorryEntry[];
    },
    enabled: !!user
  });

  // Add worry mutation
  const addWorry = useMutation({
    mutationFn: async (worry: string) => {
      if (!user) throw new Error('Must be logged in');
      
      const scheduledTime = new Date();
      scheduledTime.setHours(18, 0, 0, 0); // Default to 6 PM today
      
      const { error } = await supabase
        .from('user_tool_entries')
        .insert({
          user_id: user.id,
          tool_type: 'worry_scheduler',
          entry_data: {
            worry,
            scheduled_time: scheduledTime.toISOString(),
            processed: false
          }
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worry-entries'] });
      setNewWorry('');
      setIsAddingWorry(false);
      toast({ title: t('worryTimeScheduler.worryParked'), description: t('worryTimeScheduler.worryParkedDesc') });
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
          }
        })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['worry-entries'] });
      setProcessingWorry(null);
      setResolution('');
      toast({ title: t('worryTimeScheduler.worryProcessed'), description: t('worryTimeScheduler.worryProcessedDesc') });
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
            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={() => addWorry.mutate(newWorry)}
                disabled={!newWorry.trim() || addWorry.isPending}
              >
                {t('worryTimeScheduler.parkWorryBtn')}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsAddingWorry(false);
                  setNewWorry('');
                }}
              >
                {t('common.cancel')}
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
            {pendingWorries.map((worry) => (
              <motion.div
                key={worry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-lg border border-border bg-muted/30 flex items-start justify-between gap-2"
              >
                <div className="flex-1">
                  <p className="text-sm">{worry.worry}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {t('worryTimeScheduler.addedOn', { date: format(new Date(worry.scheduled_time), 'MMM d, h:mm a') })}
                  </p>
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
            ))}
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
              </div>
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
