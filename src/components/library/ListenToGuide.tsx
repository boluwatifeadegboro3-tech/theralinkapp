import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { narratorSpeaks } from '@/lib/narrator';

const SPEEDS = [0.8, 1, 1.2] as const;
const fmt = (s: number) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};

/**
 * Plays a guide in a calm, natural narrator voice. Audio is made once on the
 * server and reused. If the narrator is unavailable, falls back to the
 * device's own read-aloud voice. `language` is the language of `text`, which
 * is not always the app's: the Library is written in English.
 */
export function ListenToGuide({ guideId, text, compact = false, autoPlay = false, language = 'en', onStart, onEnded }: { guideId: string; text: string; language?: string; compact?: boolean; autoPlay?: boolean; onStart?: () => void; onEnded?: () => void }) {
  const say = useSay();
  const endedRef = useRef(onEnded);
  useLayoutEffect(() => { endedRef.current = onEnded; }, [onEnded]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'device'>('idle');
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState<number>(1);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => () => {
    audioRef.current?.pause();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  }, [guideId]);

  const deviceSpeak = (narratorResting = true) => {
    if (!('speechSynthesis' in window)) { setNote(say("Listening isn't available on this device.")); setStatus('idle'); return; }
    // A device with voices, but none for this language, would read it as nonsense.
    const base = language.split('-')[0].toLowerCase();
    const voices = window.speechSynthesis.getVoices?.() ?? [];
    if (base !== 'en' && voices.length && !voices.some((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === base)) {
      setNote(say("Listening isn't available in this language yet."));
      setStatus('idle');
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language;
    u.rate = 0.92;
    u.onend = () => { setPlaying(false); endedRef.current?.(); };
    window.speechSynthesis.speak(u);
    setStatus('device');
    setPlaying(true);
    setNote(narratorResting ? say('The narrator is resting, so your device is reading this instead.') : null);
  };

  const start = async () => {
    onStart?.();
    setNote(null);
    if (!narratorSpeaks(language)) { deviceSpeak(false); return; }
    setStatus('loading');
    try {
      const { data, error } = await supabase.functions.invoke('guide-narration', { body: { guideId, text } });
      if (error || !data?.url) throw error ?? new Error('no audio');
      const a = new Audio(data.url);
      a.playbackRate = speed;
      a.onloadedmetadata = () => setDuration(a.duration);
      a.ontimeupdate = () => setTime(a.currentTime);
      a.onplay = () => setPlaying(true);
      a.onpause = () => setPlaying(false);
      a.onended = () => { setPlaying(false); setTime(0); endedRef.current?.(); };
      audioRef.current = a;
      setStatus('ready');
      await a.play();
    } catch {
      deviceSpeak();
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- autoplay starts fetching and playing narration (an external system); the status updates come from that
    if (autoPlay && status === 'idle') void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, guideId]);

  const toggle = () => {
    if (status === 'device') {
      const s = window.speechSynthesis;
      if (playing) { s.pause(); setPlaying(false); } else { s.resume(); setPlaying(true); }
      return;
    }
    const a = audioRef.current;
    if (!a) { void start(); return; }
    if (a.paused) void a.play(); else a.pause();
  };

  const changeSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed as typeof SPEEDS[number]) + 1) % SPEEDS.length];
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <div className={compact ? 'mt-3' : 'mt-5 rounded-2xl border border-card-border bg-card p-3'} role="group" aria-label={say('Listen to this guide')}>
      <div className="flex items-center gap-2">
        {status === 'loading' ? (
          <Button variant="outline" size="sm" className="rounded-full gap-1.5" aria-label={say('Pause')} onClick={() => undefined}>
            <Pause className="h-4 w-4" aria-hidden="true" /> {say('Pause')}
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="rounded-full gap-1.5" onClick={toggle} aria-label={playing ? say('Pause') : status === 'idle' ? say('Listen') : say('Play')}>
            {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {playing ? say('Pause') : status === 'idle' ? say('Listen') : say('Play')}
          </Button>
        )}
        {status === 'ready' && (
          <>
            <Button variant="ghost" size="sm" className="rounded-full" aria-label={say('Back 15 seconds')}
              onClick={() => { const a = audioRef.current; if (a) a.currentTime = Math.max(0, a.currentTime - 15); }}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="ghost" size="sm" className="rounded-full tabular-nums" onClick={changeSpeed} aria-label={say('Speed {{speed}}x', { speed })}>
              {speed}x
            </Button>
          </>
        )}
        {status === 'idle' && !compact && <span className="text-xs text-muted-foreground">{say('Narrated in a calm voice')}</span>}
      </div>
      {status === 'ready' && (
        <div className="mt-3 flex items-center gap-3 px-1">
          <span className="text-xs tabular-nums text-muted-foreground">{fmt(time)}</span>
          <Slider aria-label={say('Position')} value={[time]} max={duration || 1} step={1} className="flex-1"
            onValueChange={([v]) => { if (audioRef.current) audioRef.current.currentTime = v; setTime(v); }} />
          <span className="text-xs tabular-nums text-muted-foreground">{fmt(duration)}</span>
        </div>
      )}
      {note && <p className="mt-2 px-1 text-xs text-muted-foreground" role="status">{note}</p>}
    </div>
  );
}
