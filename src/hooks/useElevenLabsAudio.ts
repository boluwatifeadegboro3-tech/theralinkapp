import { useState, useRef, useCallback } from 'react';

interface AudioState {
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
}

interface UseElevenLabsAudioOptions {
  voiceId?: 'laura' | 'brian';
}

export function useElevenLabsAudio(options: UseElevenLabsAudioOptions = {}) {
  const { voiceId = 'laura' } = options;
  
  const [state, setState] = useState<AudioState>({
    isPlaying: false,
    isLoading: false,
    error: null,
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const cleanup = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    cleanup();
    setState({ isPlaying: false, isLoading: false, error: null });
  }, [cleanup]);

  const play = useCallback(async (text: string) => {
    if (!text?.trim()) return;
    
    // Stop any current playback
    stop();
    
    setState({ isPlaying: false, isLoading: true, error: null });

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/text-to-speech`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ text, voiceId }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Request failed: ${response.status}`);
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;
      
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      
      audio.onended = () => {
        cleanup();
        setState({ isPlaying: false, isLoading: false, error: null });
      };
      
      audio.onerror = () => {
        cleanup();
        setState({ isPlaying: false, isLoading: false, error: 'Audio playback failed. Please try again.' });
      };

      // Wait for audio to be ready, then play with autoplay policy handling
      audio.oncanplaythrough = async () => {
        try {
          await audio.play();
          setState({ isPlaying: true, isLoading: false, error: null });
        } catch (playError) {
          console.error('Autoplay blocked:', playError);
          cleanup();
          setState({ 
            isPlaying: false, 
            isLoading: false, 
            error: 'Audio blocked by browser. Please click again.' 
          });
        }
      };

      // Explicitly trigger loading
      audio.load();
    } catch (error) {
      console.error('ElevenLabs TTS error:', error);
      cleanup();
      setState({ 
        isPlaying: false, 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to generate speech' 
      });
    }
  }, [voiceId, stop, cleanup]);

  const pause = useCallback(() => {
    if (audioRef.current && state.isPlaying) {
      audioRef.current.pause();
      setState(prev => ({ ...prev, isPlaying: false }));
    }
  }, [state.isPlaying]);

  const resume = useCallback(() => {
    if (audioRef.current && !state.isPlaying) {
      audioRef.current.play();
      setState(prev => ({ ...prev, isPlaying: true }));
    }
  }, [state.isPlaying]);

  const togglePlayPause = useCallback(() => {
    if (state.isPlaying) {
      pause();
    } else if (audioRef.current) {
      resume();
    }
  }, [state.isPlaying, pause, resume]);

  return {
    play,
    pause,
    resume,
    stop,
    togglePlayPause,
    isPlaying: state.isPlaying,
    isLoading: state.isLoading,
    error: state.error,
  };
}
