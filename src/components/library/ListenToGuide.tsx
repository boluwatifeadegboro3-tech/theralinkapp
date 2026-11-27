import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Reads a guide aloud with the device's own voice (no audio is sent anywhere).
 * Hidden when the browser has no speech support.
 */
export function ListenToGuide({ text, lang }: { text: string; lang?: string }) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => () => { if (supported) window.speechSynthesis.cancel(); }, [supported, text]);
  if (!supported) return null;

  const start = () => {
    const synth = window.speechSynthesis;
    if (state === 'paused') { synth.resume(); setState('playing'); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.92;
    if (lang) u.lang = lang;
    u.onend = () => setState('idle');
    u.onerror = () => setState('idle');
    utterRef.current = u;
    synth.speak(u);
    setState('playing');
  };
  const pause = () => { window.speechSynthesis.pause(); setState('paused'); };
  const stop = () => { window.speechSynthesis.cancel(); setState('idle'); };

  return (
    <div className="mt-5 flex items-center gap-2" role="group" aria-label="Listen to this guide">
      {state === 'playing' ? (
        <Button variant="outline" size="sm" className="rounded-full gap-1.5" onClick={pause}>
          <Pause className="h-4 w-4" aria-hidden="true" /> Pause
        </Button>
      ) : (
        <Button variant="outline" size="sm" className="rounded-full gap-1.5" onClick={start}>
          <Play className="h-4 w-4" aria-hidden="true" /> {state === 'paused' ? 'Resume' : 'Listen'}
        </Button>
      )}
      {state !== 'idle' && (
        <Button variant="ghost" size="sm" className="rounded-full gap-1.5" onClick={stop}>
          <Square className="h-3.5 w-3.5" aria-hidden="true" /> Stop
        </Button>
      )}
      <span className="text-xs text-muted-foreground">Read aloud by your device</span>
    </div>
  );
}
