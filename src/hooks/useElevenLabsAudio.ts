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
  const inFlightRef = useRef<Map<string, Promise<Blob>>>(new Map());
  const abortRef = useRef<AbortController | null>(null);
  const playTokenRef = useRef(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const AUDIO_CACHE_MAX = 20;

  const cleanup = useCallback(() => {
    // Stop WebAudio playback (fallback path)
    const source = audioSourceRef.current;
    if (source) {
      try {
        source.onended = null;
        source.stop();
      } catch {
        // ignore
      }
      try {
        source.disconnect();
      } catch {
        // ignore
      }
      audioSourceRef.current = null;
    }

    const audio = audioRef.current;
    if (audio) {
      // Prevent cleanup from triggering handlers that overwrite the real error
      audio.onended = null;
      audio.onerror = null;
      audio.oncanplaythrough = null;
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
    // Invalidate any pending async play and cancel in-flight request
    playTokenRef.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;

    cleanup();
    setState({ isPlaying: false, isLoading: false, error: null });
  }, [cleanup]);

  const play = useCallback(async (text: string) => {
    if (!text?.trim()) return;

    // Stop any current playback + cancel any in-flight request
    stop();
    const token = playTokenRef.current;

    // Best-effort: unlock WebAudio on user gesture (helps Safari/iOS/iframe policies)
    try {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (Ctx) {
        const ctx = audioCtxRef.current ?? new Ctx();
        audioCtxRef.current = ctx;
        if (ctx.state === 'suspended') {
          // Don't await; keep it tied to the click gesture as much as possible
          void ctx.resume();
        }
      }
    } catch {
      // ignore
    }

    const cacheKey = `${voiceId}::${text.trim()}`;
    const cachedBlob = audioCacheRef.current.get(cacheKey);

    setState({ isPlaying: false, isLoading: true, error: null });

    const playViaWebAudio = async (buffer: ArrayBuffer) => {
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) throw new Error('WebAudio not supported');

      const ctx = audioCtxRef.current ?? new Ctx();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      // decodeAudioData may detach/consume the buffer; pass a copy
      const decoded = await ctx.decodeAudioData(buffer.slice(0));

      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.connect(ctx.destination);
      audioSourceRef.current = source;

      source.onended = () => {
        cleanup();
        setState({ isPlaying: false, isLoading: false, error: null });
      };

      source.start(0);
      setState({ isPlaying: true, isLoading: false, error: null });
    };

    try {
      let audioBlob: Blob;

      if (cachedBlob) {
        // Already have the blob—no network call needed
        audioBlob = cachedBlob;
      } else {
        // De-duplicate in-flight requests for the same text
        let blobPromise = inFlightRef.current.get(cacheKey);

        if (!blobPromise) {
          const controller = new AbortController();
          abortRef.current = controller;

          blobPromise = (async () => {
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
                signal: controller.signal,
              }
            );

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.error || `Request failed: ${response.status}`);
            }

            const buf = await response.arrayBuffer();
            return new Blob([buf], { type: 'audio/mpeg' });
          })();

          inFlightRef.current.set(cacheKey, blobPromise);
        }

        try {
          audioBlob = await blobPromise;
        } finally {
          inFlightRef.current.delete(cacheKey);
        }

        // Check if this play call was cancelled while we were fetching
        if (token !== playTokenRef.current) return;

        // Cache the result
        const cache = audioCacheRef.current;
        if (cache.has(cacheKey)) cache.delete(cacheKey);
        cache.set(cacheKey, audioBlob);
        while (cache.size > AUDIO_CACHE_MAX) {
          const firstKey = cache.keys().next().value as string | undefined;
          if (!firstKey) break;
          cache.delete(firstKey);
        }
      }

      // Check again after any async work
      if (token !== playTokenRef.current) return;

      const bufferForFallbackPromise = audioBlob.arrayBuffer();

      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.preload = 'auto';
      // @ts-ignore - supported on iOS Safari
      audio.playsInline = true;

      let started = false;
      let webAudioTried = false;

      const startPlayback = async () => {
        if (started) return;
        started = true;

        try {
          await audio.play();
          setState({ isPlaying: true, isLoading: false, error: null });
        } catch (playError) {
          // If HTMLAudio is blocked/rejected, try WebAudio (often works in Safari/iframes)
          if (!webAudioTried) {
            webAudioTried = true;
            try {
              const buf = await bufferForFallbackPromise;
              cleanup();
              await playViaWebAudio(buf);
              return;
            } catch {
              // fall through
            }
          }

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
        (async () => {
          if (!webAudioTried) {
            webAudioTried = true;
            try {
              const buf = await bufferForFallbackPromise;
              cleanup();
              await playViaWebAudio(buf);
              return;
            } catch {
              // fall through
            }
          }

          const code = audio.error?.code;
          cleanup();
          setState({
            isPlaying: false,
            isLoading: false,
            error: code
              ? `Audio playback failed (code ${code}). Please try again.`
              : 'Audio playback failed. Please try again.',
          });
        })().catch(() => {
          cleanup();
          setState({ isPlaying: false, isLoading: false, error: 'Audio playback failed. Please try again.' });
        });
      };

      // Start as soon as we have enough media data
      audio.onloadeddata = startPlayback;
      audio.oncanplaythrough = startPlayback;

      audio.load();
    } catch (error) {
      console.error('ElevenLabs TTS error:', error);
      cleanup();
      setState({
        isPlaying: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to generate speech',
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
