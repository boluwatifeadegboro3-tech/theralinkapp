import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HeartHandshake, ArrowRight, ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';

type Step = 'what-happened' | 'the-story' | 'whats-true' | 'complete';

interface ReframeSession {
  whatHappened: string;
  theStory: string;
  whatsTrue: string;
}

export function RejectionReframe() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [step, setStep] = useState<Step>('what-happened');
  const [session, setSession] = useState<ReframeSession>({ whatHappened: '', theStory: '', whatsTrue: '' });

  const saveSession = useMutation({
    mutationFn: async (data: ReframeSession) => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('user_tool_entries')
        .insert({
          user_id: user.id,
          tool_type: 'rejection_reframe',
          entry_data: {
            what_happened: data.whatHappened,
            the_story: data.theStory,
            whats_true: data.whatsTrue,
            completed_at: new Date().toISOString(),
          },
        });

      if (error) throw error;
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: `${data.whatHappened} — reframed: ${data.whatsTrue}`, source_type: 'tool_entry' })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-tool-entries'] });
      notifySaved(t('rejectionReframe.toastSavedTitle'));
    },
    onError: () => notifySaveFailed(),
  });

  const momentText = `${session.whatHappened} — ${session.whatsTrue}`;

  const handleComplete = () => {
    saveSession.mutate(session);
    setStep('complete');
  };

  const handleReset = () => {
    setSession({ whatHappened: '', theStory: '', whatsTrue: '' });
    setStep('what-happened');
  };

  const renderStep = () => {
    switch (step) {
      case 'what-happened':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <HeartHandshake className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">{t('rejectionReframe.whatHappenedHeading')}</h3>
              <p className="text-sm text-muted-foreground">{t('rejectionReframe.whatHappenedSubheading')}</p>
            </div>

            <ToolHowToCard foldSummary howTo={{
              summary: t('rejectionReframe.howToSummary'),
              steps: t('rejectionReframe.howToSteps', { returnObjects: true }) as string[],
            }} />

            <Textarea
              placeholder={t('rejectionReframe.whatHappenedPlaceholder')}
              value={session.whatHappened}
              onChange={(e) => setSession({ ...session, whatHappened: e.target.value })}
              className="min-h-[100px] resize-none"
            />

            <Button
              onClick={() => setStep('the-story')}
              disabled={!session.whatHappened.trim()}
              className="w-full"
            >
              {t('rejectionReframe.continueBtn')} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        );

      case 'the-story':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <h3 className="font-semibold text-lg">{t('rejectionReframe.theStoryHeading')}</h3>
              <p className="text-sm text-muted-foreground">{t('rejectionReframe.theStorySubheading')}</p>
            </div>

            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm italic">"{session.whatHappened}"</p>
            </div>

            <Textarea
              placeholder={t('rejectionReframe.theStoryPlaceholder')}
              value={session.theStory}
              onChange={(e) => setSession({ ...session, theStory: e.target.value })}
              className="min-h-[100px] resize-none"
            />

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('what-happened')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> {t('rejectionReframe.back')}
              </Button>
              <Button
                onClick={() => setStep('whats-true')}
                disabled={!session.theStory.trim()}
                className="flex-1"
              >
                {t('rejectionReframe.continueBtn')} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </motion.div>
        );

      case 'whats-true':
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="text-center mb-6">
              <h3 className="font-semibold text-lg">{t('rejectionReframe.whatsTrueHeading')}</h3>
              <p className="text-sm text-muted-foreground">{t('rejectionReframe.whatsTrueSubheading')}</p>
            </div>

            <div className="p-3 bg-muted/50 rounded-lg">
              <p className="text-sm italic">"{session.theStory}"</p>
            </div>

            <Textarea
              placeholder={t('rejectionReframe.whatsTruePlaceholder')}
              value={session.whatsTrue}
              onChange={(e) => setSession({ ...session, whatsTrue: e.target.value })}
              className="min-h-[120px] resize-none"
            />

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('the-story')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> {t('rejectionReframe.back')}
              </Button>
              <Button
                onClick={handleComplete}
                disabled={!session.whatsTrue.trim() || saveSession.isPending}
                className="flex-1"
              >
                {t('rejectionReframe.complete')} <CheckCircle2 className="w-4 h-4 ml-2" />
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
              <HeartHandshake className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">{t('rejectionReframe.wellDone')}</h3>
            <p className="text-sm text-muted-foreground mb-6">{t('rejectionReframe.completeMessage')}</p>
            <div className="flex justify-center mb-3">
              <SaveAsMomentButton text={momentText} />
            </div>
            <Button onClick={handleReset} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> {t('rejectionReframe.workThroughAnother')}
            </Button>
          </motion.div>
        );
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-primary" />
          {t('rejectionReframe.title')}
        </CardTitle>
        <CardDescription>{t('rejectionReframe.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
