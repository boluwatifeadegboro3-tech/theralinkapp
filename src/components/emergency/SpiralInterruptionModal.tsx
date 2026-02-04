import { useState, useCallback, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { haptics } from '@/utils/haptics';
import { useFeatureUsage } from '@/hooks/useFeatureUsage';
import { useSubscription } from '@/hooks/useSubscription';
import { FeatureLimitOverlay } from '@/components/subscription/FeatureLimitOverlay';
import {
  ContainmentScreen,
  DecelerationScreen,
  OrientationScreen,
  MatchedSupportScreen,
  StabilizationScreen,
  InlineSpiralChat,
  type SpiralPhase,
  type SpiralFeeling,
} from './spiral';

interface SpiralInterruptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SpiralInterruptionModal({ open, onOpenChange }: SpiralInterruptionModalProps) {
  const [phase, setPhase] = useState<SpiralPhase | 'limit'>('containment');
  const [selectedFeeling, setSelectedFeeling] = useState<SpiralFeeling | null>(null);
  const { isPremium } = useSubscription();
  const { checkCanUse, incrementUsage, getRemaining } = useFeatureUsage();
  const [usageIncremented, setUsageIncremented] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      // Check usage limit on open
      const canUse = checkCanUse('spiral');
      if (!canUse) {
        setPhase('limit');
      } else {
        setPhase('containment');
        haptics.interrupt();
        
        // Increment usage when starting (only once per session)
        if (!usageIncremented && !isPremium) {
          incrementUsage('spiral');
          setUsageIncremented(true);
        }
      }
      setSelectedFeeling(null);
    } else {
      setUsageIncremented(false);
    }
  }, [open, checkCanUse, incrementUsage, isPremium, usageIncremented]);

  const handleContainmentContinue = useCallback(() => {
    setPhase('deceleration');
  }, []);

  const handleDecelerationContinue = useCallback(() => {
    setPhase('orientation');
  }, []);

  const handleOrientationSelect = useCallback((feeling: SpiralFeeling) => {
    setSelectedFeeling(feeling);
    // Brief pause before transitioning
    setTimeout(() => {
      setPhase('matched-support');
    }, 300);
  }, []);

  const handleMatchedSupportContinue = useCallback(() => {
    setPhase('stabilization');
  }, []);

  const handleTalk = useCallback(() => {
    setPhase('ai-chat');
  }, []);

  const handleComplete = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const handleChatBack = useCallback(() => {
    setPhase('stabilization');
  }, []);

  // Render current phase
  const renderPhase = () => {
    switch (phase) {
      case 'limit':
        return <FeatureLimitOverlay feature="spiral" onDismiss={handleComplete} />;
      case 'containment':
        return <ContainmentScreen onContinue={handleContainmentContinue} />;
      case 'deceleration':
        return <DecelerationScreen onContinue={handleDecelerationContinue} />;
      case 'orientation':
        return <OrientationScreen onSelect={handleOrientationSelect} />;
      case 'matched-support':
        return selectedFeeling ? (
          <MatchedSupportScreen feeling={selectedFeeling} onContinue={handleMatchedSupportContinue} />
        ) : null;
      case 'stabilization':
        return <StabilizationScreen onTalk={handleTalk} onComplete={handleComplete} />;
      case 'ai-chat':
        return <InlineSpiralChat onBack={handleChatBack} onComplete={handleComplete} />;
    }
  };

  // Prevent closing during early phases (except limit screen)
  const canClose = phase === 'limit' || (phase !== 'containment' && phase !== 'deceleration');

  return (
    <Dialog open={open} onOpenChange={canClose ? onOpenChange : undefined}>
      <DialogContent 
        className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden"
      >
        <div className="flex flex-col h-full">
          {/* Phase indicator - subtle dots, only show after containment and not for limit */}
          {phase !== 'containment' && phase !== 'ai-chat' && phase !== 'limit' && (
            <div className="flex justify-center gap-2 py-4 px-6">
              {(['containment', 'deceleration', 'orientation', 'matched-support', 'stabilization'] as const).map((p) => {
                const phases: SpiralPhase[] = ['containment', 'deceleration', 'orientation', 'matched-support', 'stabilization'];
                const currentIndex = phases.indexOf(phase as SpiralPhase);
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
