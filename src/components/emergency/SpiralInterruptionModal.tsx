import { useState, useCallback, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { InterruptionBreathing } from './InterruptionBreathing';
import { InterruptionGrounding } from './InterruptionGrounding';
import { InterruptionAudio } from './InterruptionAudio';
import { CognitiveRelease } from './CognitiveRelease';
import { AIProcessingPhase } from './AIProcessingPhase';
import { AISupportPhase } from './AISupportPhase';
import { RegulationReinforcement } from './RegulationReinforcement';
import { haptics } from '@/utils/haptics';
import { useNavigate } from 'react-router-dom';

type Phase = 
  | 'interruption'
  | 'release'
  | 'ai-processing'
  | 'ai-support'
  | 'reinforcement';

type InterruptionTechnique = 'breathing' | 'grounding' | 'audio';

interface AIResponse {
  insight: string;
  steps: Array<{ step: number; title: string; instruction: string }>;
  technique: string | null;
  encouragement: string;
}

interface SpiralInterruptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TECHNIQUES: InterruptionTechnique[] = ['breathing', 'grounding', 'audio'];

export function SpiralInterruptionModal({ open, onOpenChange }: SpiralInterruptionModalProps) {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('interruption');
  const [selectedTechnique, setSelectedTechnique] = useState<InterruptionTechnique>('breathing');
  const [releaseText, setReleaseText] = useState('');
  const [aiResponse, setAiResponse] = useState<AIResponse | null>(null);
  const [skippedRelease, setSkippedRelease] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (open) {
      // Randomly select a technique
      const randomTechnique = TECHNIQUES[Math.floor(Math.random() * TECHNIQUES.length)];
      setSelectedTechnique(randomTechnique);
      setPhase('interruption');
      setReleaseText('');
      setAiResponse(null);
      setSkippedRelease(false);
      haptics.interrupt();
    }
  }, [open]);

  const handleInterruptionComplete = useCallback(() => {
    setPhase('release');
  }, []);

  const handleReleaseSubmit = useCallback(async (text: string) => {
    setReleaseText(text);
    setPhase('ai-processing');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/spiral-support`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            concern: text,
            technique: selectedTechnique,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('AI request failed');
      }

      const data = await response.json();
      setAiResponse(data);
      setPhase('ai-support');
    } catch (error) {
      console.error('Failed to get AI support:', error);
      // Skip to reinforcement on error
      setPhase('reinforcement');
    }
  }, [selectedTechnique]);

  const handleReleaseSkip = useCallback(() => {
    setSkippedRelease(true);
    setPhase('reinforcement');
  }, []);

  const handleAISupportContinue = useCallback(() => {
    setPhase('reinforcement');
  }, []);

  const handleComplete = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  const handleStartExercise = useCallback((technique: string) => {
    onOpenChange(false);
    // Navigate to emergency calm page with the technique
    navigate('/emergency-calm');
  }, [onOpenChange, navigate]);

  // Render current phase
  const renderPhase = () => {
    switch (phase) {
      case 'interruption':
        switch (selectedTechnique) {
          case 'breathing':
            return <InterruptionBreathing onComplete={handleInterruptionComplete} duration={60} />;
          case 'grounding':
            return <InterruptionGrounding onComplete={handleInterruptionComplete} />;
          case 'audio':
            return <InterruptionAudio onComplete={handleInterruptionComplete} />;
        }
        break;
      case 'release':
        return <CognitiveRelease onSubmit={handleReleaseSubmit} onSkip={handleReleaseSkip} />;
      case 'ai-processing':
        return <AIProcessingPhase />;
      case 'ai-support':
        return aiResponse ? (
          <AISupportPhase aiResponse={aiResponse} onContinue={handleAISupportContinue} />
        ) : null;
      case 'reinforcement':
        return (
          <RegulationReinforcement
            aiEncouragement={aiResponse?.encouragement}
            suggestedTechnique={aiResponse?.technique}
            onComplete={handleComplete}
            onStartExercise={handleStartExercise}
          />
        );
    }
  };

  return (
    <Dialog open={open} onOpenChange={phase === 'interruption' ? undefined : onOpenChange}>
      <DialogContent 
        className="max-w-md w-[calc(100%-2rem)] sm:w-full h-[85vh] max-h-[700px] p-0 gap-0 overflow-hidden bg-background [&>button]:hidden"
      >
        <div className="flex flex-col h-full">
          {/* Phase indicator - only show after interruption */}
          {phase !== 'interruption' && (
            <div className="flex justify-center gap-2 py-4 px-6 border-b">
              {(['interruption', 'release', 'ai-processing', 'ai-support', 'reinforcement'] as Phase[]).map((p, i) => {
                const phases: Phase[] = ['interruption', 'release', 'ai-processing', 'ai-support', 'reinforcement'];
                const currentIndex = phases.indexOf(phase);
                const stepIndex = phases.indexOf(p);
                
                // Skip ai-processing and ai-support in visual indicator if skipped
                if (skippedRelease && (p === 'ai-processing' || p === 'ai-support')) {
                  return null;
                }
                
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
