import { useState, useCallback, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useFeatureUsage } from '@/hooks/useFeatureUsage';
import { useSubscription } from '@/hooks/useSubscription';
import { FeatureLimitOverlay } from '@/components/subscription/FeatureLimitOverlay';
import { InterruptPhase } from './InterruptPhase';
import { RegulatePhase } from './RegulatePhase';
import { DumpPhase } from './DumpPhase';
import { TimeHorizonPhase } from './TimeHorizonPhase';
import { TagExitPhase } from './TagExitPhase';
import type { SpiralV2Phase, SpiralSessionData } from './types';

const REENTRY_SKIP_DUMP_MS = 30 * 60 * 1000; // 30 minutes

interface SpiralSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SpiralSessionModal({ open, onOpenChange }: SpiralSessionModalProps) {
  const { user } = useAuth();
  const { isPremium } = useSubscription();
  const { checkCanUse, incrementUsage } = useFeatureUsage();
  const [phase, setPhase] = useState<SpiralV2Phase | 'limit'>('interrupt');
  const [canClose, setCanClose] = useState(false);
  const sessionRef = useRef<SpiralSessionData>({
    startedAt: Date.now(),
    thoughtDump: null,
    selectedAction: null,
    triggerTags: [],
    stateStabilised: null,
    loopedBack: false,
    durationSeconds: 0,
  });

  // Check for recent re-entry (skip dump phase if within 30 min)
  const lastSessionRef = useRef<number>(0);

  useEffect(() => {
    if (open) {
      const canUse = checkCanUse('spiral');
      if (!canUse) {
        setPhase('limit');
        setCanClose(true);
        return;
      }

      // Increment usage for free users
      if (!isPremium) {
        incrementUsage('spiral');
      }

      setPhase('interrupt');
      setCanClose(false);
      sessionRef.current = {
        startedAt: Date.now(),
        thoughtDump: null,
        selectedAction: null,
        triggerTags: [],
        stateStabilised: null,
        loopedBack: false,
        durationSeconds: 0,
      };
    }
  }, [open, checkCanUse, incrementUsage, isPremium]);

  const handleInterruptComplete = useCallback(() => {
    setPhase('regulate');
    setCanClose(true);
  }, []);

  const handleRegulateComplete = useCallback(() => {
    // Skip dump if re-entering within 30 min
    const timeSinceLast = Date.now() - lastSessionRef.current;
    if (lastSessionRef.current > 0 && timeSinceLast < REENTRY_SKIP_DUMP_MS) {
      setPhase('time-horizon');
    } else {
      setPhase('dump');
    }
  }, []);

  const handleDumpComplete = useCallback((text: string | null) => {
    sessionRef.current.thoughtDump = text;
    setPhase('time-horizon');
  }, []);

  const handleActionSelect = useCallback((action: string) => {
    sessionRef.current.selectedAction = action;
    setPhase('tag-exit');
  }, []);

  const handleLoopBack = useCallback(() => {
    sessionRef.current.loopedBack = true;
    setPhase('regulate');
  }, []);

  const handleComplete = useCallback(async (tags: string[], stabilised: boolean) => {
    const session = sessionRef.current;
    session.triggerTags = tags;
    session.stateStabilised = stabilised;
    session.durationSeconds = Math.round((Date.now() - session.startedAt) / 1000);

    lastSessionRef.current = Date.now();

    // Save to DB (graceful failure for offline)
    if (user) {
      try {
        await supabase.from('spiral_sessions').insert({
          user_id: user.id,
          started_at: new Date(session.startedAt).toISOString(),
          completed_at: new Date().toISOString(),
          thought_dump: session.thoughtDump,
          selected_action: session.selectedAction,
          trigger_tags: session.triggerTags,
          state_stabilised: session.stateStabilised,
          looped_back: session.loopedBack,
          duration_seconds: session.durationSeconds,
        });
      } catch (err) {
        console.error('Failed to save spiral session:', err);
      }
    }

    onOpenChange(false);
  }, [user, onOpenChange]);

  const handleClose = useCallback(() => {
    if (canClose) {
      onOpenChange(false);
    }
  }, [canClose, onOpenChange]);

  const renderPhase = () => {
    switch (phase) {
      case 'limit':
        return <FeatureLimitOverlay feature="spiral" onDismiss={() => onOpenChange(false)} />;
      case 'interrupt':
        return <InterruptPhase onComplete={handleInterruptComplete} />;
      case 'regulate':
        return <RegulatePhase onComplete={handleRegulateComplete} />;
      case 'dump':
        return <DumpPhase onComplete={handleDumpComplete} />;
      case 'time-horizon':
        return <TimeHorizonPhase onSelect={handleActionSelect} />;
      case 'tag-exit':
        return <TagExitPhase onComplete={handleComplete} onLoopBack={handleLoopBack} />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={canClose ? onOpenChange : undefined}>
      <DialogContent
        className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden"
      >
        <div className="flex flex-col h-full relative">
          {/* Close button - only after interrupt phase */}
          {canClose && phase !== 'limit' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="absolute top-3 right-3 z-10 h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          )}

          {/* Phase dots - shown after interrupt */}
          {canClose && phase !== 'limit' && (
            <div className="flex justify-center gap-2 py-4 px-6">
              {(['interrupt', 'regulate', 'dump', 'time-horizon', 'tag-exit'] as const).map((p) => {
                const phases: SpiralV2Phase[] = ['interrupt', 'regulate', 'dump', 'time-horizon', 'tag-exit'];
                const currentIndex = phases.indexOf(phase as SpiralV2Phase);
                const stepIndex = phases.indexOf(p);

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

          {/* Main content */}
          <div className="flex-1 overflow-y-auto">
            {renderPhase()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
