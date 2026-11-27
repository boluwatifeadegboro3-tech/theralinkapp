import { useEffect, useRef, useState } from 'react';
import { CloudRain, Moon, Pause, Play, Trees, Waves, Wind, Feather } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Track = { id: string; label: string; hint: string; icon: typeof Moon; loop: boolean };

export const SLEEP_TRACKS: Track[] = [
  { id: 'rain', label: 'Soft rain', hint: 'Steady rain on a window', icon: CloudRain, loop: true },
  { id: 'ocean', label: 'Night ocean', hint: 'Slow waves on the shore', icon: Waves, loop: true },
  { id: 'forest', label: 'Quiet forest', hint: 'Breeze and distant crickets', icon: Trees, loop: true },
  { id: 'brown', label: 'Deep hum', hint: 'Low, even sound to block noise', icon: Wind, loop: true },
  { id: 'let-the-day-go', label: 'Let the day go', hint: 'Spoken wind-down, about 2 minutes', icon: Moon, loop: false },
  { id: 'body-scan-for-sleep', label: 'Body scan for sleep', hint: 'Spoken, head to toe, about 2 minutes', icon: Feather, loop: false },
];

const TIMERS = [0, 15, 30, 60] as const;

/** Sleep sounds and spoken wind-downs. Sounds loop until stopped or the timer ends, then fade out. */
export function SleepSounds() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [minutes, setMinutes] = useState<number>(30);

  const clearTimer = () => { if (timerRef.current) window.clearTimeout(timerRef.current); timerRef.current = null; };
  const fadeOut = () => {
    const a = audioRef.current; if (!a) return;
    const step = () => {
      if (a.volume > 0.05) { a.volume = Math.max(0, a.volume - 0.05); window.setTimeout(step, 200); }
      else { a.pause(); a.volume = volume; setPlaying(false); }
    };
    step();
  };
  const armTimer = (m: number) => { clearTimer(); if (m > 0) timerRef.current = window.setTimeout(fadeOut, m * 60_000); };

  useEffect(() => () => { clearTimer(); audioRef.current?.pause(); }, []);
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume; }, [volume]);

  const choose = (t: Track) => {
    if (active === t.id && audioRef.current) {
      if (playing) { audioRef.current.pause(); clearTimer(); } else { void audioRef.current.play(); armTimer(minutes); }
      return;
    }
    audioRef.current?.pause();
    const a = new Audio(`/audio/sleep/${t.id}.mp3`);
    a.loop = t.loop;
    a.volume = volume;
    a.onplay = () => setPlaying(true);
    a.onpause = () => setPlaying(false);
    a.onended = () => setPlaying(false);
    audioRef.current = a;
    setActive(t.id);
    void a.play();
    armTimer(minutes);
  };

  return (
    <section aria-labelledby="sleep-sounds-heading" className="mt-8 rounded-3xl border border-card-border bg-card p-5">
      <h2 id="sleep-sounds-heading" className="font-display text-[24px] text-foreground">Sleep sounds</h2>
      <p className="mt-1 text-sm text-muted-foreground">Calm sounds and spoken wind-downs for night time. Keep playing them while you read or rest.</p>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SLEEP_TRACKS.map((t) => {
          const on = active === t.id && playing;
          return (
            <button key={t.id} type="button" onClick={() => choose(t)} aria-pressed={on}
              className={cn('flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors',
                on ? 'border-primary bg-primary/10' : 'border-card-border hover:bg-muted/50')}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <t.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-foreground">{t.label}</span>
                <span className="block text-xs text-muted-foreground">{t.hint}</span>
              </span>
              {on ? <Pause className="h-4 w-4 text-primary" aria-hidden="true" /> : <Play className="h-4 w-4 text-muted-foreground" aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex min-w-[180px] flex-1 items-center gap-3">
          <span className="text-xs text-muted-foreground">Volume</span>
          <Slider aria-label="Volume" value={[volume]} max={1} step={0.05} onValueChange={([v]) => setVolume(v)} className="flex-1" />
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Stop after">
          <span className="mr-1 text-xs text-muted-foreground">Stop after</span>
          {TIMERS.map((m) => (
            <Button key={m} size="sm" variant={minutes === m ? 'default' : 'ghost'} className="h-8 rounded-full px-3 text-xs"
              aria-pressed={minutes === m} onClick={() => { setMinutes(m); if (playing) armTimer(m); }}>
              {m === 0 ? 'Never' : `${m} min`}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
}
