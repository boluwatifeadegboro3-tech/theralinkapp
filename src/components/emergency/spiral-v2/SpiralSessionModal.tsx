import { useState, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFeatureUsage } from '@/hooks/useFeatureUsage';
import { InterruptPhase } from './InterruptPhase';
import { SituationalPhase } from './SituationalPhase';
import { SituationProtocol } from './SituationProtocol';
import { RegulatePhase } from './RegulatePhase';
import { DumpPhase } from './DumpPhase';
import { CrisisEscalation } from './CrisisEscalation';
import { ExitScreen } from './ExitScreen';
import type { SpiralV2Phase, SpiralSessionData, SituationType } from './types';

/**
 * The "I'm spiraling" session.
 *
 * This is a safety pathway, so it follows the product's standing rules rather
 * than the subscription rules: it is always available to everyone, it never
 * puts a model between a person and grounding, and a crisis answer goes
 * straight to human help. The earlier version charged free accounts after the
 * first screen and routed custom situations through AI, which is exactly the
 * wrong thing to do at the worst moment of someone's day.
 *
 * The path is deliberately short — slow down, say what's happening, run the
 * grounding steps, breathe, then optionally write it down and finish. Each
 * step has one job and the person can leave at any point, including the very
 * first screen.
 */

interface SpiralSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** The steps a person actually walks through, used for the progress dots. */
const CORE_PHASES: SpiralV2Phase[] = ['situational', 'protocol', 'regulate', 'dump'];

export function SpiralSessionModal({ open, onOpenChange }: SpiralSessionModalProps) {
  const { t } = useTranslation('emergency');
  const { user } = useAuth();
  // Counted for analytics only. Reaching a limit never blocks this flow.
  const { incrementUsage } = useFeatureUsage();
  const [phase, setPhase] = useState<SpiralV2Phase>('interrupt');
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

  useEffect(() => {
    if (!open) return;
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
    setPhase('interrupt');
    savedRef.current = false;
    // Usage is recorded for analytics; the result is deliberately ignored
    // because a failed or full counter must never stop someone using this.
    void incrementUsage('spiral');
  }, [open, incrementUsage]);

  const handleSituationSelect = useCallback((situation: SituationType, customDescription?: string) => {
    sessionRef.current.situationType = situation;
    sessionRef.current.customSituation = customDescription || null;
    // Deterministic: a self-harm answer always goes to human help first,
    // with no model involved and no option to skip past it.
    if (situation === 'suicidal') {
      setPhase('crisis');
    } else {
      setPhase('protocol');
    }
  }, []);

  const handleCrisisContinue = useCallback(() => {
    setPhase('protocol');
  }, []);

  const handleProtocolComplete = useCallback(() => {
    setPhase('regulate');
  }, []);

  const handleRegulateComplete = useCallback(() => {
    // Writing is optional from here; the person can finish without it.
    setPhase('dump');
  }, []);

  const handleDumpComplete = useCallback((text: string | null, shareWithThera: boolean, hasCrisisContent?: boolean) => {
    sessionRef.current.thoughtDump = text;
    sessionRef.current.sharedWithThera = shareWithThera;
    if (hasCrisisContent) {
      setPhase('crisis');
    } else {
      setPhase('exit');
    }
  }, []);

  const savedRef = useRef(false);

  /**
   * Writes the session once. It runs as soon as the finish screen opens
   * rather than only when someone presses Close, so the record survives
   * whether they close it, leave it, or navigate away.
   */
  const persistSession = useCallback(async () => {
    if (savedRef.current) return;
    savedRef.current = true;

    const session = sessionRef.current;
    session.stateStabilised = true;
    session.durationSeconds = Math.round((Date.now() - session.startedAt) / 1000);

    if (!user) return;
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
  }, [user]);

  // Persist as soon as the finish screen opens, so the record does not depend
  // on someone pressing Close.
  useEffect(() => {
    if (phase === 'exit') void persistSession();
  }, [phase, persistSession]);

  const handleExitClose = useCallback(async () => {
    await persistSession();
    onOpenChange(false);
  }, [persistSession, onOpenChange]);

  const renderPhase = () => {
    switch (phase) {
      case 'interrupt':
        // The countdown is a gentle landing, not a trap: it can be skipped.
        return <InterruptPhase onComplete={() => setPhase('situational')} />;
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
      case 'dump':
        return <DumpPhase onComplete={handleDumpComplete} />;
      case 'exit':
        return <ExitScreen onClose={handleExitClose} />;
      default:
        // Any phase we no longer run (the older AI, reflection and follow-up
        // steps) finishes the session instead of stranding the person.
        return <ExitScreen onClose={handleExitClose} />;
    }
  };

  const currentIndex = CORE_PHASES.indexOf(phase as SpiralV2Phase);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden flex flex-col"
      >
        <DialogTitle className="sr-only">
          {t('spiralSessionModal.dialogTitle', 'Spiral interruption')}
        </DialogTitle>
        <div className="flex flex-col h-full relative">
          {/* Leaving is always possible. A crisis tool that cannot be closed
              is the one thing nobody should have to fight their way out of. */}
          {phase !== 'exit' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="absolute top-3 right-3 z-10 h-8 w-8 text-muted-foreground hover:text-foreground"
              aria-label={t('spiralSessionModal.close', 'Close')}
            >
              <X className="h-4 w-4" />
            </Button>
          )}

          {currentIndex >= 0 && (
            <div className="flex justify-center gap-2 py-4 px-6" aria-hidden="true">
              {CORE_PHASES.map((p, stepIndex) => (
                <div
                  key={p}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    stepIndex <= currentIndex ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-y-auto pb-8 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
            {renderPhase()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
