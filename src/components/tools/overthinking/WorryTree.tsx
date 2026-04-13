import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TreeDeciduous, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Target, Leaf, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

type Step = 'identify' | 'actionable' | 'action-plan' | 'let-go' | 'complete';

interface WorrySession {
  worry: string;
  isActionable: boolean | null;
  actionPlan?: string;
  letGoStrategy?: string;
}

const LET_GO_STRATEGIES = [
  { id: 'accept', label: 'Accept uncertainty', description: 'Acknowledge that some things are beyond your control' },
  { id: 'distract', label: 'Healthy distraction', description: 'Redirect attention to something engaging' },
  { id: 'ground', label: 'Return to present', description: 'Use grounding to come back to now' },
  { id: 'schedule', label: 'Schedule worry time', description: 'Set a specific time to revisit this worry' },
];

export function WorryTree() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [step, setStep] = useState<Step>('identify');
  const [session, setSession] = useState<WorrySession>({
    worry: '',
    isActionable: null,
  });

  const saveSession = useMutation({
    mutationFn: async (data: WorrySession) => {
      if (!user) throw new Error('Not authenticated');
      
      const { error } = await supabase
        .from('user_tool_entries')
        .insert({
          user_id: user.id,
          tool_type: 'worry_tree',
          entry_data: {
            worry: data.worry,
            is_actionable: data.isActionable,
            action_plan: data.actionPlan,
            let_go_strategy: data.letGoStrategy,
            completed_at: new Date().toISOString(),
          },
        });
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-tool-entries'] });
      toast({
        title: 'Session saved',
        description: 'Your worry tree reflection has been saved.',
      });
    },
  });

  const handleComplete = () => {
    saveSession.mutate(session);
    setStep('complete');
  };

  const handleReset = () => {
    setSession({ worry: '', isActionable: null });
    setStep('identify');
  };

  const renderStep = () => {
    switch (step) {
      case 'identify':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <TreeDeciduous className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">What's on your mind?</h3>
              <p className="text-sm text-muted-foreground">
                Write down the worry that's taking up mental space
              </p>
            </div>
            
            <Textarea
              placeholder={t('worryTree.worryPlaceholder')}
              value={session.worry}
              onChange={(e) => setSession({ ...session, worry: e.target.value })}
              className="min-h-[120px] resize-none"
            />
            
            <Button
              onClick={() => setStep('actionable')}
              disabled={!session.worry.trim()}
              className="w-full"
            >
              Continue <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        );

      case 'actionable':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <Target className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">Can you do something about it?</h3>
              <p className="text-sm text-muted-foreground">
                Is there any action within your control?
              </p>
            </div>
            
            <div className="p-4 bg-muted/50 rounded-lg mb-4">
              <p className="text-sm italic">"{session.worry}"</p>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSession({ ...session, isActionable: true });
                  setStep('action-plan');
                }}
                className="h-auto py-4 flex-col gap-2 border-2 hover:border-primary hover:bg-primary/5"
              >
                <CheckCircle2 className="w-6 h-6 text-primary" />
                <span className="font-medium">Yes, I can act</span>
                <span className="text-xs text-muted-foreground">Plan concrete steps</span>
              </Button>
              
              <Button
                variant="outline"
                onClick={() => {
                  setSession({ ...session, isActionable: false });
                  setStep('let-go');
                }}
                className="h-auto py-4 flex-col gap-2 border-2 hover:border-secondary hover:bg-secondary/5"
              >
                <XCircle className="w-6 h-6 text-secondary" />
                <span className="font-medium">No, I can't</span>
                <span className="text-xs text-muted-foreground">Practice letting go</span>
              </Button>
            </div>
            
            <Button variant="ghost" onClick={() => setStep('identify')} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </motion.div>
        );

      case 'action-plan':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <CheckCircle2 className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">What can you do?</h3>
              <p className="text-sm text-muted-foreground">
                Write specific actions you can take, and when
              </p>
            </div>
            
            <Textarea
              placeholder="1. I will...&#10;2. By when:&#10;3. First small step:"
              value={session.actionPlan || ''}
              onChange={(e) => setSession({ ...session, actionPlan: e.target.value })}
              className="min-h-[150px] resize-none"
            />
            
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('actionable')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button
                onClick={handleComplete}
                disabled={!session.actionPlan?.trim() || saveSession.isPending}
                className="flex-1"
              >
                Complete <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        );

      case 'let-go':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <Leaf className="w-12 h-12 mx-auto text-secondary mb-3" />
              <h3 className="font-semibold text-lg">Choose a letting-go strategy</h3>
              <p className="text-sm text-muted-foreground">
                Since you can't control this, how will you release it?
              </p>
            </div>
            
            <div className="space-y-2">
              {LET_GO_STRATEGIES.map((strategy) => (
                <Button
                  key={strategy.id}
                  variant={session.letGoStrategy === strategy.id ? 'default' : 'outline'}
                  onClick={() => setSession({ ...session, letGoStrategy: strategy.id })}
                  className="w-full h-auto py-3 justify-start text-left"
                >
                  <div>
                    <div className="font-medium">{strategy.label}</div>
                    <div className="text-xs opacity-80">{strategy.description}</div>
                  </div>
                </Button>
              ))}
            </div>
            
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('actionable')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
              <Button
                onClick={handleComplete}
                disabled={!session.letGoStrategy || saveSession.isPending}
                className="flex-1"
              >
                Complete <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        );

      case 'complete':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <TreeDeciduous className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">Well done!</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {session.isActionable
                ? t('worryTree.actionableMessage')
                : t('worryTree.releaseMessage')}
            </p>
            <Button onClick={handleReset} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> Work through another worry
            </Button>
          </motion.div>
        );
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <TreeDeciduous className="w-5 h-5 text-primary" />
          Worry Tree
        </CardTitle>
        <CardDescription>
          A decision tree to sort productive from unproductive worries
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
