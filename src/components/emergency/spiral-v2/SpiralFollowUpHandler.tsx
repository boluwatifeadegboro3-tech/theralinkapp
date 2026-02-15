import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';
import { haptics } from '@/utils/haptics';

interface SpiralFollowUpHandlerProps {
  onReopenSpiral: () => void;
}

export function SpiralFollowUpHandler({ onReopenSpiral }: SpiralFollowUpHandlerProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [dismissed, setDismissed] = useState(false);

  const { data: pendingFollowUp } = useQuery({
    queryKey: ['spiral-followup-pending', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('spiral_followups')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .lte('notify_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user,
    staleTime: 30_000,
  });

  const respond = useMutation({
    mutationFn: async (response: string) => {
      if (!pendingFollowUp) return;
      await supabase
        .from('spiral_followups')
        .update({
          response,
          status: 'responded',
          responded_at: new Date().toISOString(),
        })
        .eq('id', pendingFollowUp.id);
    },
    onSuccess: (_, response) => {
      queryClient.invalidateQueries({ queryKey: ['spiral-followup-pending'] });
      if (response === 'worse') {
        onReopenSpiral();
      }
      setDismissed(true);
    },
  });

  const handleResponse = (response: string) => {
    haptics.tap();
    respond.mutate(response);
  };

  if (!pendingFollowUp || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="rounded-xl border border-border bg-card p-4 mb-6"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
            <MessageCircle className="h-4 w-4 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">How did that go?</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleResponse('better')}
            className="flex-1 active:scale-[0.98]"
          >
            😊 Better
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleResponse('same')}
            className="flex-1 active:scale-[0.98]"
          >
            😐 Same
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleResponse('worse')}
            className="flex-1 active:scale-[0.98]"
          >
            😟 Worse
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
