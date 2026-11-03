import { useState, useRef, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AudioState {
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
}

interface UseElevenLabsAudioOptions {
  voiceId?: 'laura' | 'brian';
}

// ═══════════════════════════════════════════════════════════════════════════════
// GLOBAL SINGLETONS - survive component remounts, prevent credit waste
// ═══════════════════════════════════════════════════════════════════════════════
const CACHE_VERSION = 'tts_v4_2026-01-16'; // Increment to invalidate stale caches
const AUDIO_CACHE_MAX = 30;
const globalAudioCache = new Map<string, Blob>();
const globalInFlight = new Map<string, Promise<Blob>>();

// Minimum expected bytes for audio sanity check (helps detect truncated audio)
const getMinExpectedBytes = (textLength: number) => {
  if (textLength <= 50) return 0; // Short text, no minimum
  return Math.min(textLength * 50, 10000); // Rough heuristic: ~50 bytes per char, cap at 10KB
};

// Debug mode: enable via localStorage.setItem('ELEVEN_AUDIO_DEBUG', '1')
const isDebug = () => typeof localStorage !== 'undefined' && localStorage.getItem('ELEVEN_AUDIO_DEBUG') === '1';

function debugLog(...args: unknown[]) {
  if (isDebug()) {
    console.log('[ElevenLabs Audio]', new Date().toISOString(), ...args);
  }
}

// Helper to get current user's access token
async function getAccessToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}

export function useElevenLabsAudio(options: UseElevenLabsAudioOptions = {}) {
  const { voiceId = 'laura' } = options;
  
  const [state, setState] = useState<AudioState>({
    isPlaying: false,
    isLoading: false,
    error: null,
  });
  
  // Per-instance refs for audio elements
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  
  // Session ID - increments on each play(), guards async continuations
  const sessionIdRef = useRef(0);
  
  // WebAudio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  
  // Track last played cache key for retry-from-cache
  const lastCacheKeyRef = useRef<string | null>(null);

  // Cleanup only stops playback, does NOT clear global cache
  const stopPlaybackOnly = useCallback((sessionId?: number) => {
    // If sessionId provided, only cleanup if it matches current session
    if (sessionId !== undefined && sessionId !== sessionIdRef.current) {
      debugLog('stopPlaybackOnly skipped - stale session', { sessionId, current: sessionIdRef.current });
      return;
    }

    // Stop WebAudio
    const source = audioSourceRef.current;
    if (source) {
      try {
        source.onended = null;
        source.stop();
      } catch { /* ignore */ }
      try {
        source.disconnect();
      } catch { /* ignore */ }
      audioSourceRef.current = null;
    }

    // Stop HTMLAudio
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.oncanplaythrough = null;
      audio.onloadeddata = null;
      audio.ontimeupdate = null;
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    }

    // Revoke object URL
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
  }, []);

  const stop = useCallback(() => {
    debugLog('stop() called');
    // Increment session to invalidate any pending async work
    sessionIdRef.current += 1;
    
    // Abort any in-flight fetch
    abortRef.current?.abort();
    abortRef.current = null;

    stopPlaybackOnly();
    setState({ isPlaying: false, isLoading: false, error: null });
  }, [stopPlaybackOnly]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      debugLog('Hook unmounting, stopping playback');
      sessionIdRef.current += 1;
      abortRef.current?.abort();
      stopPlaybackOnly();
    };
  }, [stopPlaybackOnly]);

  const play = useCallback(async (text: string) => {
    if (!text?.trim()) return;

    // Increment session and capture it
    sessionIdRef.current += 1;
    const sessionId = sessionIdRef.current;
    debugLog('play() started', { sessionId, textLength: text.length });

    // Stop any current playback first
    abortRef.current?.abort();
    stopPlaybackOnly();
    
    setState({ isPlaying: false, isLoading: true, error: null });

    // Best-effort: unlock WebAudio on user gesture
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        const ctx = audioCtxRef.current ?? new Ctx();
        audioCtxRef.current = ctx;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }
      }
    } catch { /* ignore */ }

    const cacheKey = `${CACHE_VERSION}::${voiceId}::${text.trim()}`;
    lastCacheKeyRef.current = cacheKey;
    
    let cachedBlob = globalAudioCache.get(cacheKey);
    
    // Validate cached blob isn't suspiciously small (truncated audio from old bugs)
    if (cachedBlob) {
      const minBytes = getMinExpectedBytes(text.length);
      if (minBytes > 0 && cachedBlob.size < minBytes) {
        debugLog('Evicting invalid cached blob (too small)', { 
          cacheKey, 
          size: cachedBlob.size, 
          minExpected: minBytes,
          textLength: text.length 
        });
        globalAudioCache.delete(cacheKey);
        cachedBlob = undefined;
      }
    }

    // Helper: play via WebAudio API (fallback for blocked HTML5 Audio)
    const playViaWebAudio = async (buffer: ArrayBuffer) => {
      if (sessionId !== sessionIdRef.current) {
        debugLog('playViaWebAudio aborted - stale session');
        return;
      }

      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) throw new Error('WebAudio not supported');

      const ctx = audioCtxRef.current ?? new Ctx();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const decoded = await ctx.decodeAudioData(buffer.slice(0));
      debugLog('WebAudio decoded', { duration: decoded.duration, sessionId });

      if (sessionId !== sessionIdRef.current) {
        debugLog('playViaWebAudio aborted after decode - stale session');
        return;
      }

      const source = ctx.createBufferSource();
      source.buffer = decoded;
      source.connect(ctx.destination);
      audioSourceRef.current = source;

      source.onended = () => {
        if (sessionId === sessionIdRef.current) {
          debugLog('WebAudio ended naturally', { sessionId });
          stopPlaybackOnly(sessionId);
          setState({ isPlaying: false, isLoading: false, error: null });
        }
      };

      source.start(0);
      debugLog('WebAudio started', { sessionId });
      setState({ isPlaying: true, isLoading: false, error: null });
    };

    try {
      let audioBlob: Blob;

      if (cachedBlob) {
        debugLog('Using cached blob', { cacheKey, size: cachedBlob.size });
        audioBlob = cachedBlob;
      } else {
        // Check for in-flight request
        let blobPromise = globalInFlight.get(cacheKey);

        if (!blobPromise) {
          debugLog('Starting new fetch', { cacheKey });
          const controller = new AbortController();
          abortRef.current = controller;

          blobPromise = (async () => {
            // Get the user's session token for authentication
            const accessToken = await getAccessToken();
            if (!accessToken) {
              throw new Error('Please sign in to use voice features');
            }

            const response = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/text-to-speech`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
                  'Authorization': `Bearer ${accessToken}`,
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
            debugLog('Fetch complete', { bytes: buf.byteLength, textLength: text.length });
            
            // Sanity check: don't cache suspiciously small audio
            const minBytes = getMinExpectedBytes(text.length);
            if (minBytes > 0 && buf.byteLength < minBytes) {
              debugLog('Rejecting small audio buffer', { bytes: buf.byteLength, minExpected: minBytes });
              throw new Error('Voice generation returned incomplete audio. Please try again.');
            }
            
            return new Blob([buf], { type: 'audio/mpeg' });
          })();

          globalInFlight.set(cacheKey, blobPromise);
        } else {
          debugLog('Joining existing in-flight request', { cacheKey });
        }

        try {
          audioBlob = await blobPromise;
        } finally {
          globalInFlight.delete(cacheKey);
        }

        // Check session after async
        if (sessionId !== sessionIdRef.current) {
          debugLog('Aborted after fetch - stale session', { sessionId, current: sessionIdRef.current });
          return;
        }

        // Cache the blob
        if (globalAudioCache.has(cacheKey)) globalAudioCache.delete(cacheKey);
        globalAudioCache.set(cacheKey, audioBlob);
        
        // LRU eviction
        while (globalAudioCache.size > AUDIO_CACHE_MAX) {
          const firstKey = globalAudioCache.keys().next().value as string | undefined;
          if (!firstKey) break;
          globalAudioCache.delete(firstKey);
        }
      }

      // Check session again
      if (sessionId !== sessionIdRef.current) {
        debugLog('Aborted before playback - stale session');
        return;
      }

      // Get buffer for potential WebAudio fallback
      const bufferPromise = audioBlob.arrayBuffer();

      const audioUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = audioUrl;

      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.preload = 'auto';
      (audio as HTMLAudioElement & { playsInline?: boolean }).playsInline = true;

      let playbackStarted = false;
      let webAudioAttempted = false;
      let playStartTime = 0;

      // Timeupdate logging for debug
      if (isDebug()) {
        audio.ontimeupdate = () => {
          debugLog('timeupdate', { currentTime: audio.currentTime, duration: audio.duration, sessionId });
        };
      }

      const tryWebAudioFallback = async (reason: string) => {
        if (webAudioAttempted) return false;
        webAudioAttempted = true;
        debugLog('Trying WebAudio fallback', { reason, sessionId });

        try {
          const buf = await bufferPromise;
          if (sessionId !== sessionIdRef.current) return false;
          stopPlaybackOnly(sessionId);
          await playViaWebAudio(buf);
          return true;
        } catch (e) {
          debugLog('WebAudio fallback failed', e);
          return false;
        }
      };

      const startPlayback = async () => {
        if (playbackStarted) return;
        if (sessionId !== sessionIdRef.current) return;
        playbackStarted = true;

        debugLog('Attempting audio.play()', { sessionId, duration: audio.duration });

        try {
          playStartTime = Date.now();
          await audio.play();
          debugLog('audio.play() succeeded', { sessionId });
          if (sessionId === sessionIdRef.current) {
            setState({ isPlaying: true, isLoading: false, error: null });
          }
        } catch (playError) {
          debugLog('audio.play() failed', playError);
          
          const success = await tryWebAudioFallback('play() rejected');
          if (!success && sessionId === sessionIdRef.current) {
            audio.onerror = null;
            audio.onended = null;
            stopPlaybackOnly(sessionId);
            setState({
              isPlaying: false,
              isLoading: false,
              error: 'Audio was blocked by the browser. Tap play again to allow sound.',
            });
          }
        }
      };

      audio.onended = () => {
        if (sessionId !== sessionIdRef.current) {
          debugLog('onended ignored - stale session', { sessionId });
          return;
        }

        const playDuration = Date.now() - playStartTime;
        const blobSize = audioBlob.size;
        debugLog('audio.onended', { sessionId, playDuration, blobSize, currentTime: audio.currentTime, duration: audio.duration });

        // Early-stop detection: if audio ended suspiciously fast with a large blob, try WebAudio
        if (playDuration < 1500 && blobSize > 20000 && audio.currentTime < 1.5) {
          debugLog('Suspicious early stop detected - trying WebAudio');
          (async () => {
            const success = await tryWebAudioFallback('early stop');
            if (!success && sessionId === sessionIdRef.current) {
              stopPlaybackOnly(sessionId);
              setState({ isPlaying: false, isLoading: false, error: null });
            }
          })();
        } else {
          stopPlaybackOnly(sessionId);
          setState({ isPlaying: false, isLoading: false, error: null });
        }
      };

      audio.onerror = () => {
        if (sessionId !== sessionIdRef.current) {
          debugLog('onerror ignored - stale session', { sessionId });
          return;
        }

        const code = audio.error?.code;
        debugLog('audio.onerror', { code, sessionId });

        (async () => {
          const success = await tryWebAudioFallback('onerror');
          if (!success && sessionId === sessionIdRef.current) {
            stopPlaybackOnly(sessionId);
            setState({
              isPlaying: false,
              isLoading: false,
              error: code
                ? `Audio playback failed (code ${code}). Please try again.`
                : 'Audio playback failed. Please try again.',
            });
          }
        })();
      };

      audio.onloadeddata = startPlayback;
      audio.oncanplaythrough = startPlayback;

      audio.load();
      debugLog('audio.load() called', { sessionId });

    } catch (error) {
      // Handle AbortError gracefully - not a real error
      if (error instanceof Error && error.name === 'AbortError') {
        debugLog('Fetch aborted', { sessionId });
        if (sessionId === sessionIdRef.current) {
          setState({ isPlaying: false, isLoading: false, error: null });
        }
        return;
      }

      debugLog('play() error', error);
      if (sessionId === sessionIdRef.current) {
        stopPlaybackOnly(sessionId);
        setState({
          isPlaying: false,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Failed to generate speech',
        });
      }
    }
  }, [voiceId, stopPlaybackOnly]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    if (audio && state.isPlaying) {
      debugLog('pause()');
      audio.pause();
      setState(prev => ({ ...prev, isPlaying: false }));
    }
  }, [state.isPlaying]);

  const resume = useCallback(async () => {
    const audio = audioRef.current;
    
    // If we have an active audio element, resume it
    if (audio && audio.src && !state.isPlaying && !state.isLoading) {
      debugLog('resume() - resuming HTMLAudio');
      try {
        await audio.play();
        setState(prev => ({ ...prev, isPlaying: true }));
        return;
      } catch (err) {
        debugLog('resume() HTMLAudio failed', err);
        // Fall through to replay from cache
      }
    }
    
    // No active audio element - try to replay from cache
    const cacheKey = lastCacheKeyRef.current;
    if (cacheKey && globalAudioCache.has(cacheKey)) {
      debugLog('resume() - no active audio, replaying from cache');
      const parts = cacheKey.split('::');
      const text = parts.slice(2).join('::'); // Skip CACHE_VERSION and voiceId
      if (text) {
        await play(text);
      }
    } else {
      debugLog('resume() - nothing to resume, no cache available');
    }
  }, [state.isPlaying, state.isLoading, play]);

  const togglePlayPause = useCallback(() => {
    if (state.isPlaying) {
      pause();
    } else if (audioRef.current) {
      resume();
    }
  }, [state.isPlaying, pause, resume]);

  // Replay from cache without regenerating (credit-saving retry)
  const replayFromCache = useCallback(async () => {
    const cacheKey = lastCacheKeyRef.current;
    if (!cacheKey) return false;
    
    const cachedBlob = globalAudioCache.get(cacheKey);
    if (!cachedBlob) return false;

    debugLog('replayFromCache', { cacheKey, size: cachedBlob.size });
    
    // Extract text from cache key (skip version and voiceId prefix)
    const parts = cacheKey.split('::');
    const text = parts.slice(2).join('::'); // Skip CACHE_VERSION and voiceId
    await play(text);
    return true;
  }, [play]);

  return {
    play,
    pause,
    resume,
    stop,
    togglePlayPause,
    replayFromCache,
    isPlaying: state.isPlaying,
    isLoading: state.isLoading,
    error: state.error,
    // eslint-disable-next-line react-hooks/refs -- best-effort UI hint (show/hide a replay affordance) read from an imperative cache; self-corrects on the next natural re-render if briefly stale
    hasCache: lastCacheKeyRef.current ? globalAudioCache.has(lastCacheKeyRef.current) : false,
  };
}
