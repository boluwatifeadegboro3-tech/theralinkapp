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
  const audioCacheRef = useRef<Map<string, Blob>>(new Map());
  const AUDIO_CACHE_MAX = 20;

  const cleanup = useCallback(() => {
    const audio = audioRef.current;

    if (audio) {
      // Prevent cleanup from triggering error handlers that overwrite the real error
      audio.onended = null;
      audio.onerror = null;
      // @ts-expect-error - browser event exists, TS typing varies
      audio.oncanplaythrough = null;
      // @ts-expect-error - browser event exists, TS typing varies
      audio.onloadeddata = null;

      audio.pause();
      audio.src = '';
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

    const cacheKey = `${voiceId}::${text.trim()}`;
    const cachedBlob = audioCacheRef.current.get(cacheKey);

    setState({ isPlaying: false, isLoading: true, error: null });

    try {
      let audioBlob: Blob;

      if (cachedBlob) {
        audioBlob = cachedBlob;
      } else {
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

        // Force correct MIME type even if the proxy omits it
        const audioBuffer = await response.arrayBuffer();
        audioBlob = new Blob([audioBuffer], { type: 'audio/mpeg' });

        // Small in-memory LRU cache to avoid re-spending voice credits
        const cache = audioCacheRef.current;
        if (cache.has(cacheKey)) cache.delete(cacheKey);
        cache.set(cacheKey, audioBlob);
        while (cache.size > AUDIO_CACHE_MAX) {
          const firstKey = cache.keys().next().value as string | undefined;
          if (!firstKey) break;
          cache.delete(firstKey);
        }
      }

      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.preload = 'auto';
      // @ts-expect-error - supported on iOS Safari
      audio.playsInline = true;

      let started = false;
      const startPlayback = async () => {
        if (started) return;
        started = true;

        try {
          await audio.play();
          setState({ isPlaying: true, isLoading: false, error: null });
        } catch (playError) {
          console.error('Audio play() rejected:', playError);

          // Avoid our cleanup triggering audio.onerror and overwriting this message
          audio.onerror = null;
          audio.onended = null;

          cleanup();
          setState({
            isPlaying: false,
            isLoading: false,
            error: 'Audio was blocked by the browser. Tap play again to allow sound.',
          });
        }
      };

      audio.onended = () => {
        cleanup();
        setState({ isPlaying: false, isLoading: false, error: null });
      };

      audio.onerror = () => {
        const code = audio.error?.code;
        cleanup();
        setState({
          isPlaying: false,
          isLoading: false,
          error: code
            ? `Audio playback failed (code ${code}). Please try again.`
            : 'Audio playback failed. Please try again.',
        });
      };

      // Start as soon as we have enough media data (more reliable than canplaythrough alone)
      // @ts-expect-error - event exists, TS typing varies
      audio.onloadeddata = startPlayback;
      // @ts-expect-error - event exists, TS typing varies
      audio.oncanplaythrough = startPlayback;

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
