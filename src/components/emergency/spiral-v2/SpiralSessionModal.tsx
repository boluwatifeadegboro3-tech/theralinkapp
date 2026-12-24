import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useTypedWorkTracker } from '@/hooks/useTypedWorkTracker';
import { DiscardChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFeatureUsage } from '@/hooks/useFeatureUsage';
import { useSubscription } from '@/hooks/useSubscription';
import { FeatureLimitOverlay } from '@/components/subscription/FeatureLimitOverlay';
import { InterruptPhase } from './InterruptPhase';
import { SituationalPhase } from './SituationalPhase';
import { SituationProtocol } from './SituationProtocol';
import { RegulatePhase } from './RegulatePhase';
import { DumpPhase } from './DumpPhase';
import { CustomSituationAI } from './CustomSituationAI';
import { TimeHorizonPhase } from './TimeHorizonPhase';
import { TagExitPhase } from './TagExitPhase';
import { CrisisEscalation } from './CrisisEscalation';
import { AIAnalysisPhase } from './AIAnalysisPhase';
import { FollowUpScheduler } from './FollowUpScheduler';
import { ReflectionCapture } from './ReflectionCapture';
import { ExitScreen } from './ExitScreen';
import type { SpiralV2Phase, SpiralSessionData, SituationType } from './types';

const REENTRY_SKIP_DUMP_MS = 30 * 60 * 1000;

interface SpiralSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SpiralSessionModal({ open, onOpenChange }: SpiralSessionModalProps) {
  const say = useSay();
  const { t } = useTranslation('emergency');
  const { user } = useAuth();
  const { isPremium } = useSubscription();
  const { checkCanUse, incrementUsage } = useFeatureUsage();
  const [phase, setPhase] = useState<SpiralV2Phase | 'limit' | 'followup'>('interrupt');
  const [canClose, setCanClose] = useState(false);
  const { onInputCapture, hasUnsavedWork, reset: resetTypedWork } = useTypedWorkTracker();
  const [confirmClose, setConfirmClose] = useState(false);
  const sessionRef = useRef<SpiralSessionData>({
    startedAt: 0,
    situationType: null,
    customSituation: null,
    thoughtDump: null,
    sharedWithThera: false,
    selectedAction: null,
    triggerTags: [],
    customTrigger: null,
    stateStabilised: null,
    loopedBack: false,
    durationSeconds: 0,
    reflectionLearning: null,
    reflectionMostHelpful: null,
  });

  const lastSessionRef = useRef<number>(0);

  useEffect(() => {
    if (open) {
      const canUse = checkCanUse('spiral');
      if (!canUse) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- opening the modal also has to call incrementUsage, a one-time side effect; this can't be derived during render
        setPhase('limit');
        setCanClose(true);
        return;
      }
      if (!isPremium) {
        incrementUsage('spiral');
      }
      resetTypedWork();
      setConfirmClose(false);
      setPhase('interrupt');
      setCanClose(false);
      sessionRef.current = {
        startedAt: Date.now(),
        situationType: null,
        customSituation: null,
        thoughtDump: null,
        sharedWithThera: false,
        selectedAction: null,
        triggerTags: [],
        customTrigger: null,
        stateStabilised: null,
        loopedBack: false,
        durationSeconds: 0,
        reflectionLearning: null,
        reflectionMostHelpful: null,
      };
    }
  }, [open, checkCanUse, incrementUsage, isPremium]);

  const handleInterruptComplete = useCallback(() => {
    if (!isPremium) {
      setPhase('limit');
    } else {
      setPhase('situational');
    }
    setCanClose(true);
  }, [isPremium]);

  const handleSituationSelect = useCallback((situation: SituationType, customDescription?: string) => {
    sessionRef.current.situationType = situation;
    sessionRef.current.customSituation = customDescription || null;
    if (situation === 'suicidal') {
      setPhase('crisis');
    } else if (situation === 'custom' && customDescription?.trim()) {
      setPhase('custom-ai');
    } else {
      setPhase('protocol');
    }
  }, []);

  const handleCrisisContinue = useCallback(() => {
    setPhase('protocol');
  }, []);

  const handleProtocolComplete = useCallback(() => {
    // After protocol, let user write down what happened
    const timeSinceLast = Date.now() - lastSessionRef.current;
    if (lastSessionRef.current > 0 && timeSinceLast < REENTRY_SKIP_DUMP_MS) {
      setPhase('regulate');
    } else {
      setPhase('dump');
    }
  }, []);

  const handleDumpComplete = useCallback((text: string | null, shareWithThera: boolean, hasCrisisContent?: boolean) => {
    sessionRef.current.thoughtDump = text;
    sessionRef.current.sharedWithThera = shareWithThera;
    if (hasCrisisContent) {
      setPhase('crisis');
    } else if (shareWithThera && text) {
      setPhase('ai-analysis');
    } else {
      setPhase('regulate');
    }
  }, []);

  const handleRegulateComplete = useCallback(() => {
    setPhase('tag-exit');
  }, []);

  const handleTagExitComplete = useCallback((tags: string[], customTrigger: string | null) => {
    sessionRef.current.triggerTags = tags;
    sessionRef.current.customTrigger = customTrigger;
    setPhase('time-horizon');
  }, []);

  const handleActionSelect = useCallback((action: string) => {
    sessionRef.current.selectedAction = action;
    setPhase('reflection');
  }, []);

  const handleReflectionComplete = useCallback((learning: string, mostHelpful: string) => {
    sessionRef.current.reflectionLearning = learning;
    sessionRef.current.reflectionMostHelpful = mostHelpful;
    setPhase('followup');
  }, []);

  const handleLoopBack = useCallback(() => {
    sessionRef.current.loopedBack = true;
    setPhase('regulate');
  }, []);

  const handleAIAnalysisContinue = useCallback(() => {
    setPhase('reflection');
  }, []);

  const handleCustomAIContinue = useCallback(() => {
    setPhase('protocol');
  }, []);

  const handleCustomAITalkToThera = useCallback(() => {
    setPhase('ai-analysis');
  }, []);

  const handleFollowUpDone = useCallback(() => {
    setPhase('exit');
  }, []);

  const handleExitClose = useCallback(async () => {
    const session = sessionRef.current;
    session.stateStabilised = true;
    session.durationSeconds = Math.round((Date.now() - session.startedAt) / 1000);
    lastSessionRef.current = Date.now();

    if (user) {
      try {
        await supabase.from('spiral_sessions').insert({
          user_id: user.id,
          started_at: new Date(session.startedAt).toISOString(),
          completed_at: new Date().toISOString(),
          thought_dump: session.thoughtDump,
          selected_action: session.selectedAction,
          trigger_tags: session.triggerTags,
          custom_trigger: session.customTrigger,
          state_stabilised: session.stateStabilised,
          looped_back: session.loopedBack,
          duration_seconds: session.durationSeconds,
          situation_type: session.situationType,
          reflection_learning: session.reflectionLearning,
          reflection_most_helpful: session.reflectionMostHelpful,
        } as any);
      } catch (err) {
        console.error('Failed to save spiral session:', err);
      }
    }
    resetTypedWork();
    onOpenChange(false);
  }, [user, onOpenChange, resetTypedWork]);

  const handleClose = useCallback(() => {
    if (hasUnsavedWork()) { setConfirmClose(true); return; }
    onOpenChange(false);
  }, [hasUnsavedWork, onOpenChange]);

  const CORE_PHASES: SpiralV2Phase[] = ['situational', 'protocol', 'dump', 'regulate', 'tag-exit'];

  const renderPhase = () => {
    switch (phase) {
      case 'limit':
        return <FeatureLimitOverlay feature="spiral" onDismiss={() => onOpenChange(false)} />;
      case 'interrupt':
        return <InterruptPhase onComplete={handleInterruptComplete} />;
      case 'situational':
        return <SituationalPhase onSelect={handleSituationSelect} />;
      case 'crisis':
        return <CrisisEscalation onContinue={handleCrisisContinue} />;
      case 'protocol':
        return (
          <SituationProtocol
            situationType={sessionRef.current.situationType || 'panic'}
            onComplete={handleProtocolComplete}
          />
        );
      case 'regulate':
        return <RegulatePhase onComplete={handleRegulateComplete} />;
      case 'tag-exit':
        return <TagExitPhase onComplete={handleTagExitComplete} />;
      case 'dump':
        return <DumpPhase onComplete={handleDumpComplete} />;
      case 'ai-analysis':
        return (
          <AIAnalysisPhase
            thoughtDump={sessionRef.current.thoughtDump ?? ''}
            triggerTags={sessionRef.current.triggerTags}
            customTrigger={sessionRef.current.customTrigger}
            onContinue={handleAIAnalysisContinue}
          />
        );
      case 'time-horizon':
        return <TimeHorizonPhase onSelect={handleActionSelect} />;
      case 'custom-ai':
        return (
          <CustomSituationAI
            customSituation={sessionRef.current.customSituation || ''}
            onContinue={handleCustomAIContinue}
            onTalkToThera={handleCustomAITalkToThera}
          />
        );
      case 'reflection':
        return <ReflectionCapture onComplete={handleReflectionComplete} />;
      case 'followup':
        return <FollowUpScheduler onDone={handleFollowUpDone} />;
      case 'exit':
        return <ExitScreen onClose={handleExitClose} />;
    }
  };

  return (
    <>
    <Dialog open={open} onOpenChange={next => { if (!next) handleClose(); }}>
      <DialogContent
        className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden flex flex-col"
      >
        <DialogTitle className="sr-only">{t('spiralSessionModal.dialogTitle', 'Spiral Interruption')}</DialogTitle>
        <div className="flex flex-col h-full relative">
          {(
            <Button
              variant="ghost"
              size="sm"
              aria-label={say('Go back')}
              onClick={handleClose}
              className="absolute top-3 right-3 z-10 h-9 bg-background text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" /> {say('Go back')}
            </Button>
          )}

          {canClose && phase !== 'limit' && phase !== 'exit' && phase !== 'followup' && phase !== 'crisis' && phase !== 'ai-analysis' && (
            <div className="flex justify-center gap-2 py-4 px-6">
              {CORE_PHASES.map((p) => {
                const currentIndex = CORE_PHASES.indexOf(phase as SpiralV2Phase);
                const stepIndex = CORE_PHASES.indexOf(p);
                return (
                  <div
                    key={p}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      stepIndex <= currentIndex ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                );
              })}
            </div>
          )}

          <div onInputCapture={onInputCapture} className={`flex-1 min-h-0 pt-14 ${phase === 'ai-analysis' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto pb-8 overscroll-contain'}`} style={phase !== 'ai-analysis' ? { WebkitOverflowScrolling: 'touch' } : undefined}>
            {/* eslint-disable-next-line react-hooks/refs -- sessionRef is a deliberate non-reactive accumulator, written in handlers alongside setPhase (which is what triggers this render) and read here right after; never stale */}
            {renderPhase()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
    <DiscardChangesDialog
      open={confirmClose}
      whatIsLost="what you have written in this practice"
      onKeepEditing={() => setConfirmClose(false)}
      onDiscard={() => { resetTypedWork(); setConfirmClose(false); onOpenChange(false); }}
    />
    </>
  );
}
