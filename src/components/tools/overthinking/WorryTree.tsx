import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { TreeDeciduous, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Target, Leaf, RotateCcw, Clock } from 'lucide-react';
import { CompletionCheck } from '@/components/CompletionCheck';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { saveToolEntry } from '@/lib/toolEntry';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';
import { worryTreeIdeas, isStuckAnswer } from '@/lib/worryTreeIdeas';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { BringToSessionButton } from '@/components/session/BringToSessionButton';
import { buildSessionTopicDetail } from '@/lib/sessionTopics';
import { useSay } from '@/i18n/plain';

type Step = 'identify' | 'actionable' | 'action-plan' | 'let-go' | 'complete';

interface WorrySession {
  worry: string;
  isActionable: boolean | null;
  actionPlan?: string;
  letGoStrategy?: string;
}

const LET_GO_STRATEGY_IDS = ['accept', 'distract', 'ground', 'schedule'] as const;

export function WorryTree() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [step, setStep] = useState<Step>('identify');
  const [showIdeas, setShowIdeas] = useState(false);
  const [session, setSession] = useState<WorrySession>({
    worry: '',
    isActionable: null,
  });

  const saveSession = useMutation({
    mutationFn: async (data: WorrySession) => {
      if (!user) throw new Error('Not authenticated');
      
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'worry_tree',
        entryData: {
          worry: data.worry,
          is_actionable: data.isActionable,
          action_plan: data.actionPlan,
          let_go_strategy: data.letGoStrategy,
        },
        completedAt: new Date().toISOString(),
      });

      if (error) throw error;
      const resolution = data.isActionable ? data.actionPlan : data.letGoStrategy && `letting go by: ${data.letGoStrategy}`;
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: `${data.worry}${resolution ? ` — ${resolution}` : ''}`, source_type: 'tool_entry' })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-tool-entries'] });
      notifySaved(t('worryTree.toastSavedTitle'));
    },
    onError: () => notifySaveFailed(),
  });

  const resolution = session.isActionable ? session.actionPlan : session.letGoStrategy && say('letting go by: {{strategy}}', { strategy: session.letGoStrategy });
  const momentText = `${session.worry}${resolution ? ` — ${resolution}` : ''}`;

  const handleComplete = () => {
    saveSession.mutate(session);
    setStep('complete');
  };

  const handleReset = () => {
    setSession({ worry: '', isActionable: null });
    setShowIdeas(false);
    setStep('identify');
  };

  const renderStep = () => {
    switch (step) {
      case 'identify':
        return (
          <SoftTransition key={step} className="space-y-4">
            <div className="text-center mb-6">
              <TreeDeciduous className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">{t('worryTree.identifyHeading')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('worryTree.identifySubheading')}
              </p>
            </div>

            <ToolHowToCard foldSummary howTo={{
              summary: t('worryTree.howToSummary'),
              steps: t('worryTree.howToSteps', { returnObjects: true }) as string[],
            }} />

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
              {t('worryTree.continueBtn')} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </SoftTransition>
        );

      case 'actionable':
        return (
          <SoftTransition key={step} className="space-y-4">
            <div className="text-center mb-6">
              <Target className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">{t('worryTree.actionableHeading')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('worryTree.actionableSubheading')}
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
                <span className="font-medium">{t('worryTree.yesICanAct')}</span>
                <span className="text-xs text-muted-foreground">{t('worryTree.planConcreteSteps')}</span>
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
                <span className="font-medium">{t('worryTree.noICant')}</span>
                <span className="text-xs text-muted-foreground">{t('worryTree.practiceLettingGo')}</span>
              </Button>
            </div>

            <Button variant="ghost" onClick={() => setStep('identify')} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" /> {t('worryTree.back')}
            </Button>
          </SoftTransition>
        );

      case 'action-plan':
        return (
          <SoftTransition key={step} className="space-y-4">
            <div className="text-center mb-6">
              <CheckCircle2 className="w-12 h-12 mx-auto text-primary mb-3" />
              <h3 className="font-semibold text-lg">{t('worryTree.actionPlanHeading')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('worryTree.actionPlanSubheading')}
              </p>
            </div>

            <Textarea
              placeholder={t('worryTree.actionPlanPlaceholder')}
              value={session.actionPlan || ''}
              onChange={(e) => setSession({ ...session, actionPlan: e.target.value })}
              className="min-h-[150px] resize-none"
            />

            {(showIdeas || isStuckAnswer(session.actionPlan || '')) ? (
              <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-2">
                <p className="text-sm font-medium">{say('Not sure? Try one of these first steps:')}</p>
                {worryTreeIdeas(session.worry).map((idea) => (
                  <Button key={idea} type="button" variant="outline" size="sm"
                    className="w-full h-auto py-2 justify-start text-left whitespace-normal"
                    onClick={() => setSession({ ...session, actionPlan: say(idea) })}>
                    {say(idea)}
                  </Button>
                ))}
              </div>
            ) : (
              <Button type="button" variant="link" size="sm" className="px-0" onClick={() => setShowIdeas(true)}>
                {say('Not sure what to do? Help me break it down')}
              </Button>
            )}

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('actionable')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> {t('worryTree.back')}
              </Button>
              <Button
                onClick={handleComplete}
                disabled={!session.actionPlan?.trim() || isStuckAnswer(session.actionPlan) || saveSession.isPending}
                className="flex-1"
              >
                {t('worryTree.complete')} <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </SoftTransition>
        );

      case 'let-go':
        return (
          <SoftTransition key={step} className="space-y-4">
            <div className="text-center mb-6">
              <Leaf className="w-12 h-12 mx-auto text-secondary mb-3" />
              <h3 className="font-semibold text-lg">{t('worryTree.letGoHeading')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('worryTree.letGoSubheading')}
              </p>
            </div>

            <div className="space-y-2">
              {LET_GO_STRATEGY_IDS.map((id) => (
                <Button
                  key={id}
                  variant={session.letGoStrategy === id ? 'default' : 'outline'}
                  onClick={() => setSession({ ...session, letGoStrategy: id })}
                  className="w-full h-auto py-3 justify-start text-left"
                >
                  <div>
                    <div className="font-medium">{t(`worryTree.letGoStrategies.${id}.label`)}</div>
                    <div className="text-xs opacity-80">{t(`worryTree.letGoStrategies.${id}.description`)}</div>
                  </div>
                </Button>
              ))}
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setStep('actionable')}>
                <ArrowLeft className="w-4 h-4 mr-2" /> {t('worryTree.back')}
              </Button>
              <Button
                onClick={handleComplete}
                disabled={!session.letGoStrategy || saveSession.isPending}
                className="flex-1"
              >
                {t('worryTree.complete')} <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </SoftTransition>
        );

      case 'complete':
        return (
          <SoftTransition key={step} className="text-center py-6">
            <CompletionCheck size={48} className="mx-auto mb-4 text-primary" label={t('worryTree.wellDone')} />
            <h3 className="font-semibold text-lg mb-2">{t('worryTree.wellDone')}</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {session.isActionable
                ? t('worryTree.actionableMessage')
                : t('worryTree.releaseMessage')}
            </p>
            {/* Picking "schedule" here was previously just a saved label —
                nothing actually scheduled anything. This links straight to
                the real Worry Time Scheduler tool so the choice made here
                leads to the tool built to act on it. */}
            {session.letGoStrategy === 'schedule' && (
              <Button asChild variant="outline" className="mb-3 w-full">
                <Link to="/tools?tool=worry-time">
                  <Clock className="w-4 h-4 mr-2" /> {t('worryTree.scheduleThisWorry')}
                </Link>
              </Button>
            )}
            <div className="flex flex-wrap justify-center gap-2 mb-3">
              <SaveAsMomentButton text={momentText} />
              <BringToSessionButton
                source="worry_tree"
                text={buildSessionTopicDetail({
                  title: 'Worry tree',
                  lines: [
                    { label: 'My worry', value: session.worry },
                    { label: session.isActionable ? say('What I decided to do') : say('How I am letting it go'), value: (session.isActionable ? session.actionPlan : session.letGoStrategy) ?? '' },
                  ],
                })}
              />
            </div>
            <Button onClick={handleReset} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" /> {t('worryTree.workThroughAnother')}
            </Button>
            <ToolkitMomentSuggestionLink toolType="worry_tree" className="mt-3 flex items-center justify-center gap-1.5" />
          </SoftTransition>
        );
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <TreeDeciduous className="w-5 h-5 text-primary" />
          {t('worryTree.title')}
        </CardTitle>
        <CardDescription>
          {t('worryTree.description')}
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
