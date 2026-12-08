import { SeamlessLoop } from '@/lib/seamlessLoop';
import { useEffect, useRef, useState } from 'react';
import { CloudRain, Moon, Pause, Play, Trees, Waves, Wind, Feather, Music, Flame, Headphones, Bell, Radio, HeartPulse, Orbit } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Track = { id: string; label: string; hint: string; icon: typeof Moon; loop: boolean };

export const SLEEP_TRACKS: Track[] = [
  { id: 'rain', label: 'Soft rain', hint: 'Steady rain on a window', icon: CloudRain, loop: true },
  { id: 'ocean', label: 'Night ocean', hint: 'Slow waves on the shore', icon: Waves, loop: true },
  { id: 'forest', label: 'Quiet forest', hint: 'Breeze and distant crickets', icon: Trees, loop: true },
  { id: 'brown', label: 'Deep hum', hint: 'Low, even sound to block noise', icon: Wind, loop: true },
  { id: 'soft-piano', label: 'Soft piano', hint: 'Slow, sparse notes for winding down', icon: Music, loop: true },
  { id: 'fireplace', label: 'Fireplace', hint: 'Crackling fire, wind outside', icon: Flame, loop: true },
  { id: 'calm-focus', label: 'Calm focus', hint: 'Warm, steady tones for working or studying', icon: Headphones, loop: true },
  { id: 'singing-bowls', label: 'Singing bowls', hint: 'Slow, ringing bowls that fade out', icon: Bell, loop: true },
  { id: 'breathing-pace', label: 'Breathing pace', hint: 'Breathe in as it rises (4s), out as it falls (6s)', icon: HeartPulse, loop: true },
  { id: 'pink-noise', label: 'Soft static', hint: 'Gentle, even hiss that masks noise', icon: Radio, loop: true },
  { id: 'let-the-day-go', label: 'Let the day go', hint: 'Spoken wind-down, about 2 minutes', icon: Moon, loop: false },
  { id: 'body-scan-for-sleep', label: 'Body scan for sleep', hint: 'Spoken, head to toe, about 2 minutes', icon: Feather, loop: false },
];

const TIMERS = [0, 15, 30, 60] as const;

// One player for the whole app: leaving the Library keeps the sound going
// until the person presses it again to stop.
type Player = HTMLAudioElement | SeamlessLoop;
const shared: { audio: Player | null; id: string | null; timer: number | null } = { audio: null, id: null, timer: null };
function clearSharedTimer() { if (shared.timer) window.clearTimeout(shared.timer); shared.timer = null; }
function armSharedTimer(minutes: number, onEnd: () => void) {
  clearSharedTimer();
  if (minutes > 0) shared.timer = window.setTimeout(onEnd, minutes * 60_000);
}
function setSharedPlayer(audio: Player, id: string) { shared.audio = audio; shared.id = id; }

const SPATIAL_KEY = 'theralink:sounds-8d';
function readSpatial() { try { return localStorage.getItem(SPATIAL_KEY) === '1'; } catch { return false; } }

/** Sleep sounds and spoken wind-downs. Sounds keep playing in the background until stopped (or an optional timer ends). */
export function SleepSounds() {
  const audioRef = useRef<Player | null>(shared.audio);
  const [active, setActive] = useState<string | null>(shared.id);
  const [playing, setPlaying] = useState(!!shared.audio && !shared.audio.paused);
  const [volume, setVolume] = useState(shared.audio?.volume ?? 0.7);
  const [minutes, setMinutes] = useState<number>(0);
  const [spatial, setSpatial] = useState(readSpatial);
  const toggleSpatial = (on: boolean) => {
    setSpatial(on);
    try { localStorage.setItem(SPATIAL_KEY, on ? '1' : '0'); } catch { /* optional */ }
    if (shared.audio instanceof SeamlessLoop) shared.audio.spatial = on;
  };

  const clearTimer = clearSharedTimer;
  const fadeOut = () => {
    const a = shared.audio; if (!a) return;
    const v = a.volume;
    const step = () => {
      if (a.volume > 0.05) { a.volume = Math.max(0, a.volume - 0.05); window.setTimeout(step, 200); }
      else { a.pause(); a.volume = v; setPlaying(false); }
    };
    step();
  };
  const armTimer = (m: number) => armSharedTimer(m, fadeOut);

  useEffect(() => {
    const a = shared.audio; if (!a) return;
    if (a instanceof SeamlessLoop) { a.onChange = () => setPlaying(!a.paused); return () => { a.onChange = null; }; }
    const on = () => setPlaying(true); const off = () => setPlaying(false);
    a.addEventListener('play', on); a.addEventListener('pause', off); a.addEventListener('ended', off);
    return () => { a.removeEventListener('play', on); a.removeEventListener('pause', off); a.removeEventListener('ended', off); };
  }, [active]);
  useEffect(() => { if (shared.audio) shared.audio.volume = volume; }, [volume]);

  const choose = (t: Track) => {
    if (active === t.id && shared.audio) {
      if (!shared.audio.paused) { shared.audio.pause(); clearTimer(); setPlaying(false); } else { void shared.audio.play().catch(() => setPlaying(false)); setPlaying(true); armTimer(minutes); }
      return;
    }
    if (shared.audio instanceof SeamlessLoop) shared.audio.dispose();
    else shared.audio?.pause();
    const url = `/audio/sleep/${t.id}.mp3`;
    const a: Player = t.loop && typeof window.AudioContext !== 'undefined' ? new SeamlessLoop(url) : new Audio(url);
    a.volume = volume;
    if (a instanceof SeamlessLoop) a.spatial = spatial;
    setSharedPlayer(a, t.id);
    audioRef.current = a;
    setActive(t.id);
    setPlaying(true);
    void a.play().catch(() => setPlaying(false));
    armTimer(minutes);
  };

  return (
    <section aria-labelledby="sleep-sounds-heading" className="mt-8 rounded-3xl border border-card-border bg-card p-5">
      <h2 id="sleep-sounds-heading" className="font-display text-[24px] text-foreground">Calm sounds</h2>
      <p className="mt-1 text-sm text-muted-foreground">Sounds and spoken wind-downs to rest, focus or sleep. They keep playing while you read or rest.</p>
      <div className="mt-4 flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3">
        <Orbit className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <label htmlFor="sounds-8d" className="block text-sm font-medium text-foreground">8D sound</label>
          <span id="sounds-8d-hint" className="block text-xs text-muted-foreground">The sound sweeps clearly from one ear to the other. Use stereo headphones. Turn it off if it makes you dizzy. Spoken wind-downs stay still.</span>
        </span>
        <Switch id="sounds-8d" checked={spatial} onCheckedChange={toggleSpatial} aria-describedby="sounds-8d-hint" />
      </div>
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
