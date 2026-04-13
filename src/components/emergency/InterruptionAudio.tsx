import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Loader2 } from 'lucide-react';
import { useElevenLabsAudio } from '@/hooks/useElevenLabsAudio';
import { haptics } from '@/utils/haptics';
import { useTranslation } from 'react-i18next';

interface InterruptionAudioProps {
  onComplete: () => void;
}

const PATTERN_BREAK_MESSAGES = [
  "Pause. Breathe. You are safe in this moment. Nothing else matters right now except this breath.",
  "Stop. Feel your feet on the ground. You are here, you are present, and you are okay.",
  "Right now, nothing else matters. Just breathe with me. In... and out. You're doing great.",
  "This feeling will pass. Stay with me for a moment. One breath at a time.",
  "You pressed pause on the spiral. That took courage. Now, just breathe. I'm here with you.",
];

export function InterruptionAudio({ onComplete }: InterruptionAudioProps) {
  const { t } = useTranslation('emergency');
  const [selectedMessage] = useState(() => 
    PATTERN_BREAK_MESSAGES[Math.floor(Math.random() * PATTERN_BREAK_MESSAGES.length)]
  );
  const [displayedText, setDisplayedText] = useState('');
  const [audioStarted, setAudioStarted] = useState(false);
  const [minimumTimeElapsed, setMinimumTimeElapsed] = useState(false);

  const { isLoading, isPlaying, error, play } = useElevenLabsAudio();

  // Start audio on mount
  useEffect(() => {
    const startAudio = async () => {
      haptics.interrupt();
      setAudioStarted(true);
      await play(selectedMessage);
    };
    startAudio();
  }, [selectedMessage, play]);

  // Minimum display time of 30 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinimumTimeElapsed(true);
    }, 30000);

    return () => clearTimeout(timer);
  }, []);

  // Complete when audio finishes AND minimum time has elapsed
  useEffect(() => {
    if (audioStarted && !isPlaying && !isLoading && minimumTimeElapsed) {
      haptics.complete();
      onComplete();
    }
  }, [audioStarted, isPlaying, isLoading, minimumTimeElapsed, onComplete]);

  // Typewriter effect for text
  useEffect(() => {
    if (!audioStarted) return;

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex <= selectedMessage.length) {
        setDisplayedText(selectedMessage.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, 60); // Adjust speed for reading pace

    return () => clearInterval(interval);
  }, [audioStarted, selectedMessage]);

  // Fallback if audio fails - just show text and wait for minimum time
  useEffect(() => {
    if (error) {
      console.log('Audio failed, falling back to text-only');
      // Show full text immediately if audio fails
      setDisplayedText(selectedMessage);
    }
  }, [error, selectedMessage]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] px-6">
      {/* Audio visualization */}
      <div className="relative w-20 h-20 mb-8">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <>
            {/* Pulsing rings during playback */}
            <motion.div
              className="absolute inset-0 bg-primary/10 rounded-full"
              animate={isPlaying ? {
                scale: [1, 1.3, 1],
                opacity: [0.3, 0.1, 0.3],
              } : {}}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute inset-2 bg-primary/20 rounded-full"
              animate={isPlaying ? {
                scale: [1, 1.2, 1],
                opacity: [0.4, 0.2, 0.4],
              } : {}}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 0.3,
              }}
            />
            <div className="absolute inset-4 bg-primary/30 rounded-full flex items-center justify-center">
              <Volume2 className="w-8 h-8 text-primary" />
            </div>
          </>
        )}
      </div>

      {/* Displayed text with typewriter effect */}
      <div className="max-w-md text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl text-foreground leading-relaxed"
        >
          {displayedText}
          {displayedText.length < selectedMessage.length && (
            <span className="animate-pulse">|</span>
          )}
        </motion.p>
      </div>

      {/* Error fallback message */}
      {error && (
        <p className="text-sm text-muted-foreground mt-4">
          Read these words slowly. Let them settle.
        </p>
      )}

      {/* Progress indicator */}
      <div className="mt-8 text-sm text-muted-foreground">
        {isPlaying ? 'Listen and breathe...' : minimumTimeElapsed ? 'Ready to continue...' : 'Take your time...'}
      </div>
    </div>
  );
}
