import { SeamlessLoop } from '@/lib/seamlessLoop';
import { useEffect, useRef, useState } from 'react';
import { CloudRain, Moon, Pause, Play, Trees, Waves, Wind, Feather, Music, Flame, Headphones, Bell, Radio, HeartPulse, Orbit } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { momentImageForPath } from '@/lib/momentImages';
import { useSay } from '@/i18n/plain';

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

/** Sounds grouped by what they are, shown as photo tiles. */
const SOUND_GROUPS: { title: string; ids: string[] }[] = [
  { title: 'Nature', ids: ['rain', 'ocean', 'forest', 'fireplace'] },
  { title: 'Steady sound', ids: ['brown', 'pink-noise', 'calm-focus', 'breathing-pace'] },
  { title: 'Music', ids: ['soft-piano', 'singing-bowls'] },
  { title: 'Spoken wind-downs', ids: ['let-the-day-go', 'body-scan-for-sleep'] },
];

/** A calm photo for each sound, from the same set the Moments use. */
const TRACK_PHOTO: Record<string, string> = {
  rain: 'tearful', ocean: 'anger', forest: 'ground', fireplace: 'low',
  brown: 'faraway', 'pink-noise': 'sensory-overload', 'calm-focus': 'overthinking-exhaustion', 'breathing-pace': 'racing-heart',
  'soft-piano': 'rest-guilt', 'singing-bowls': 'spiralling',
  'let-the-day-go': 'cant-sleep', 'body-scan-for-sleep': 'lonely',
};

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
  const say = useSay();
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

  const current = SLEEP_TRACKS.find((t) => t.id === active) ?? null;

  const tile = (t: Track) => {
    const on = active === t.id && playing;
    const img = momentImageForPath(`/moments/${TRACK_PHOTO[t.id] ?? 'ground'}`);
    return (
      <button
        key={t.id}
        type="button"
        onClick={() => choose(t)}
        aria-pressed={on}
        aria-label={`${on ? say('Pause') : say('Play')} ${t.label}`}
        className={cn(
          'on-photo tap group relative flex h-[140px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border text-left shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          on ? 'border-forest ring-2 ring-forest' : 'border-card-border',
        )}
      >
        {img && <img src={img} alt="" width={400} height={300} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />}
        <span className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" aria-hidden="true" />
        <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-forest" aria-hidden="true">
          {on ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
        </span>
        <span className="relative p-3 font-display text-[17px] leading-tight text-background">{t.label}</span>
      </button>
    );
  };

  return (
    <section aria-labelledby="sleep-sounds-heading" className="space-y-7">
      <h2 id="sleep-sounds-heading" className="sr-only">{say('Sounds')}</h2>

      <div className="flex items-center gap-3 rounded-2xl border border-card-border bg-card px-4 py-3">
        <Orbit className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <label htmlFor="sounds-8d" className="block text-[15px] font-medium text-foreground">{say('8D sound')}</label>
          <span id="sounds-8d-hint" className="block text-[13px] text-muted-foreground">{say('Wear headphones. The sound sweeps clearly from one ear to the other.')}</span>
        </span>
        <Switch id="sounds-8d" checked={spatial} onCheckedChange={toggleSpatial} aria-describedby="sounds-8d-hint" />
      </div>

      {current && (
        <div className="sticky top-2 z-10 space-y-3 rounded-2xl border border-card-border bg-card/95 p-4 shadow-soft backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => choose(current)}
              aria-label={playing ? say('Pause {{label}}', { label: current.label }) : say('Play {{label}}', { label: current.label })}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-muted-foreground">{playing ? say('Now playing') : say('Paused')}</p>
              <p className="truncate text-[15px] font-semibold text-foreground">{say(current.label)}</p>
            </div>
          </div>
          <Slider aria-label={say('Volume')} value={[volume]} max={1} step={0.05} onValueChange={([v]) => setVolume(v)} />
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label={say('Stop after')}>
            <span className="mr-1 text-[13px] text-muted-foreground">{say('Stop after')}</span>
            {TIMERS.map((m) => (
              <Button key={m} size="sm" variant={minutes === m ? 'default' : 'ghost'} className="h-8 rounded-full px-3 text-xs"
                aria-pressed={minutes === m} onClick={() => { setMinutes(m); if (playing) armTimer(m); }}>
                {m === 0 ? say('Never') : say('{{m}} min', { m })}
              </Button>
            ))}
          </div>
        </div>
      )}

      {SOUND_GROUPS.map((g) => (
        <section key={g.title} aria-labelledby={`sounds-${g.ids[0]}`}>
          <h3 id={`sounds-${g.ids[0]}`} className="font-display text-[22px] leading-tight text-foreground">{say(g.title)}</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
            {g.ids.map((id) => SLEEP_TRACKS.find((t) => t.id === id)).filter((t): t is Track => Boolean(t)).map(tile)}
          </div>
        </section>
      ))}

    </section>
  );
}
