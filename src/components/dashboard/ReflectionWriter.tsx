import { useState, useEffect, memo } from 'react';
import { noticeWriting } from '@/lib/crisisWatch';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Pencil, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { useTranslation } from 'react-i18next';
import { fade } from '@/lib/motion';

interface ReflectionWriterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ReflectionWriter = memo(function ReflectionWriter({ open, onOpenChange }: ReflectionWriterProps) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [text, setText] = useState('');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();

  const { data: todayCheckIn, isLoading } = useQuery({
    queryKey: ['today-checkin-reflection', user?.id, todayISO],
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from('check_ins')
        .select('id, reflection_text')
        .eq('user_id', user.id)
        .gte('created_at', todayISO)
        .order('created_at', { ascending: false })
        .limit(1);
      return data?.[0] ?? null;
    },
    enabled: !!user && open,
  });

  useEffect(() => {
    if (todayCheckIn?.reflection_text) {
      setText(todayCheckIn.reflection_text);
    } else {
      setText('');
    }
  }, [todayCheckIn]);

  const saveReflection = useMutation({
    mutationFn: async () => {
      if (!user || !todayCheckIn) throw new Error('No check in found');
      const { error } = await supabase
        .from('check_ins')
        .update({ reflection_text: text.trim() })
        .eq('id', todayCheckIn.id);
      if (error) throw error;
    },
    onSuccess: () => {
      noticeWriting(text);
      queryClient.invalidateQueries({ queryKey: ['daily-goals'] });
      queryClient.invalidateQueries({ queryKey: ['today-checkin-reflection'] });
      toast({
        title: t('reflection.saved'),
        action: (
          <ToastAction altText={t('reflection.viewAll')} onClick={() => navigate('/reflections')}>
            {t('reflection.viewAll')}
          </ToastAction>
        ),
      });
      onOpenChange(false);
    },
    onError: () => {
      toast({ title: t('reflection.saveFailed'), variant: 'destructive' });
    },
  });

  const hasCheckIn = todayCheckIn !== null && todayCheckIn !== undefined;
  const hasExistingReflection = !!todayCheckIn?.reflection_text;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pencil className="h-5 w-5 text-primary" />
            {hasExistingReflection ? t('reflection.editTitle') : t('reflection.writeTitle')}
          </DialogTitle>
          <DialogDescription>
            {t('reflection.description')}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div key="loading" {...fade} className="py-8 text-center text-muted-foreground text-sm">
              {t('reflection.loading')}
            </motion.div>
          ) : !hasCheckIn ? (
            <motion.div key="no-checkin" {...fade} className="py-6 text-center space-y-3">
              <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto" />
              <p className="text-sm text-muted-foreground">
                {t('reflection.needCheckIn')}
              </p>
              <Button
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  navigate('/check-in');
                }}
              >
                {t('reflection.goToCheckIn')}
              </Button>
            </motion.div>
          ) : (
            <motion.div key="form" {...fade} className="space-y-4">
              <Textarea
                placeholder={t('reflection.placeholder')}
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={5}
                className="resize-none"
                autoFocus
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {text.trim().length > 0 ? t('reflection.words', { count: text.trim().split(/\s+/).length }) : t('reflection.startWriting')}
                </span>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
                    {t('reflection.cancel')}
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => saveReflection.mutate()}
                    disabled={text.trim().length === 0 || saveReflection.isPending}
                    className="gap-1.5"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t('reflection.save')}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
});
