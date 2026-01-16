import { useState, useRef, useEffect } from 'react';
import { CloudRain, Waves, TreePine, Radio, Volume2, VolumeX } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';

interface Sound {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  url: string;
}

const SOUNDS: Sound[] = [
  {
    id: 'rain',
    name: 'Rain',
    icon: CloudRain,
    url: 'https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    icon: Waves,
    url: 'https://assets.mixkit.co/active_storage/sfx/2432/2432-preview.mp3',
  },
  {
    id: 'forest',
    name: 'Forest',
    icon: TreePine,
    url: 'https://assets.mixkit.co/active_storage/sfx/2419/2419-preview.mp3',
  },
  {
    id: 'white-noise',
    name: 'White Noise',
    icon: Radio,
    url: 'https://assets.mixkit.co/active_storage/sfx/1126/1126-preview.mp3',
  },
];

interface AmbientSoundPlayerProps {
  className?: string;
  compact?: boolean;
}

export function AmbientSoundPlayer({ className, compact = false }: AmbientSoundPlayerProps) {
  const [activeSounds, setActiveSounds] = useState<Set<string>>(new Set());
  const [volumes, setVolumes] = useState<Record<string, number>>(() => {
    const stored = localStorage.getItem('ambient-volumes');
    return stored ? JSON.parse(stored) : { rain: 50, ocean: 50, forest: 50, 'white-noise': 50 };
  });
  const [masterMuted, setMasterMuted] = useState(false);
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  // Initialize audio elements
  useEffect(() => {
    SOUNDS.forEach((sound) => {
      if (!audioRefs.current[sound.id]) {
        const audio = new Audio(sound.url);
        audio.loop = true;
        audio.volume = (volumes[sound.id] || 50) / 100;
        audioRefs.current[sound.id] = audio;
      }
    });

    return () => {
      // Cleanup on unmount
      Object.values(audioRefs.current).forEach((audio) => {
        audio.pause();
        audio.src = '';
      });
    };
  }, []);

  // Persist volumes
  useEffect(() => {
    localStorage.setItem('ambient-volumes', JSON.stringify(volumes));
  }, [volumes]);

  const toggleSound = (soundId: string) => {
    const audio = audioRefs.current[soundId];
    if (!audio) return;

    if (activeSounds.has(soundId)) {
      audio.pause();
      setActiveSounds((prev) => {
        const next = new Set(prev);
        next.delete(soundId);
        return next;
      });
    } else {
      audio.volume = masterMuted ? 0 : (volumes[soundId] || 50) / 100;
      audio.play().catch(console.error);
      setActiveSounds((prev) => new Set(prev).add(soundId));
    }
  };

  const handleVolumeChange = (soundId: string, value: number[]) => {
    const volume = value[0];
    setVolumes((prev) => ({ ...prev, [soundId]: volume }));
    
    const audio = audioRefs.current[soundId];
    if (audio && !masterMuted) {
      audio.volume = volume / 100;
    }
  };

  const toggleMasterMute = () => {
    const newMuted = !masterMuted;
    setMasterMuted(newMuted);
    
    Object.entries(audioRefs.current).forEach(([id, audio]) => {
      if (activeSounds.has(id)) {
        audio.volume = newMuted ? 0 : (volumes[id] || 50) / 100;
      }
    });
  };

  return (
    <div className={cn('bg-card/80 backdrop-blur-sm rounded-xl p-4 border border-border', className)}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-foreground">
          {compact ? 'Sounds' : 'Ambient Sounds'}
        </h3>
        <button
          onClick={toggleMasterMute}
          className="p-1.5 rounded-full hover:bg-muted transition-colors"
        >
          {masterMuted ? (
            <VolumeX className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Volume2 className="h-4 w-4 text-primary" />
          )}
        </button>
      </div>

      <div className={cn('grid gap-2', compact ? 'grid-cols-4' : 'grid-cols-4', 'mb-4')}>
        {SOUNDS.map((sound) => {
          const Icon = sound.icon;
          const isActive = activeSounds.has(sound.id);
          return (
            <button
              key={sound.id}
              onClick={() => toggleSound(sound.id)}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-lg transition-all',
                isActive
                  ? 'bg-primary/20 border border-primary/50'
                  : 'bg-muted/50 border border-transparent hover:bg-muted'
              )}
            >
              <Icon className={cn(compact ? 'h-4 w-4' : 'h-5 w-5', isActive ? 'text-primary' : 'text-muted-foreground')} />
              {!compact && (
                <span className={cn('text-xs', isActive ? 'text-primary' : 'text-muted-foreground')}>
                  {sound.name}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Volume sliders for active sounds */}
      {activeSounds.size > 0 && (
        <div className="space-y-2">
          {SOUNDS.filter((s) => activeSounds.has(s.id)).map((sound) => (
            <div key={sound.id} className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground w-16">{sound.name}</span>
              <Slider
                value={[volumes[sound.id] || 50]}
                onValueChange={(v) => handleVolumeChange(sound.id, v)}
                max={100}
                step={1}
                className="flex-1"
                disabled={masterMuted}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
