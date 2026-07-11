import { useState, useEffect, useRef } from 'react';
import { Waves, Play, Pause, CheckCircle2, RotateCcw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';

type Phase = 'setup' | 'surfing' | 'post-rate' | 'saved';

const TOTAL_SECONDS = 15 * 60;

const PROMPTS: { atSecond: number; text: string }[] = [
  { atSecond: 0, text: '\'The urge has started. Take a slow breath. You don\'t have to act on it.' },
  { atSecond: 180, text: 'Notice where you feel this in your body. Is it tension? Heat? Restlessness? Just observe.' },
  { atSecond: 360, text: 'Urges are like waves. they build, peak, and pass. You are the shore, not the wave.' },
  { atSecond: 540, text: 'Observe the urge without judging it. It is information, not a command.' },
  { atSecond: 720, text: '\'\'You\'re past the halfway point. Many urges peak between 5–10 minutes. Notice if it\'s shifting.' },
  { atSecond: 900, text: 'You are not your urge. There is space between the feeling and the action. You are in that space.' },
];

function WaveAnimation({ intensity }: { intensity: number }) {
  const amplitude = 8 + intensity * 2;
  const freq = 0.8 + intensity * 0.05;
  return (
    <div className="relative h-20 overflow-hidden rounded-lg bg-gradient-to-b from-blue-50/60 to-blue-100/60 border border-blue-200/50">
      <svg
        className="absolute bottom-0 w-full"
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        style={{ animation: `wave ${2 / freq}s ease-in-out infinite` }}
      >
        <path
          d={`M0,${30 - amplitude} C50,${30 + amplitude} 150,${30 - amplitude} 200,30 C250,${30 + amplitude} 350,${30 - amplitude} 400,${30 - amplitude} L400,60 L0,60 Z`}
          fill="hsl(var(--primary) / 0.15)"
        />
        <path
          d={`M0,${35 - amplitude * 0.7} C60,${35 + amplitude * 0.7} 140,${35 - amplitude * 0.7} 200,35 C260,${35 + amplitude * 0.7} 340,${35 - amplitude * 0.7} 400,${35 - amplitude * 0.7} L400,60 L0,60 Z`}
          fill="hsl(var(--primary) / 0.10)"
        />
      </svg>
      <style>{`
        @keyframes wave {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(-30px); }
        }
      `}</style>
    </div>
  );
}

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

export function UrgeSurfingTimer() {
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('setup');
  const [urgeDescription, setUrgeDescription] = useState('');
  const [preIntensity, setPreIntensity] = useState(6);
  const [postIntensity, setPostIntensity] = useState(6);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [visiblePrompt, setVisiblePrompt] = useState(PROMPTS[0].text);
  const [saving, setSaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(e => {
          const next = e + 1;
          if (next >= TOTAL_SECONDS) {
            setRunning(false);
            setPhase('post-rate');
            return TOTAL_SECONDS;
          }
          // Check if a new prompt should appear
          const nextPromptIdx = PROMPTS.reduce((best, p, i) => p.atSecond <= next ? i : best, 0);
          if (nextPromptIdx >= 0 && nextPromptIdx !== currentPromptIndex) {
            setCurrentPromptIndex(nextPromptIdx);
            setVisiblePrompt(PROMPTS[nextPromptIdx].text);
          }
          return next;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, currentPromptIndex]);

  const startSurfing = () => {
    setElapsed(0);
    setCurrentPromptIndex(0);
    setVisiblePrompt(PROMPTS[0].text);
    setRunning(true);
    setPhase('surfing');
  };

  const endEarly = () => {
    setRunning(false);
    setPhase('post-rate');
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await supabase.from('user_tool_entries').insert({
        user_id: user.id,
        tool_type: 'urge_surfing',
        entry_data: {
          urge_description: urgeDescription,
          pre_intensity: preIntensity,
          post_intensity: postIntensity,
          duration_s: elapsed,
          reduction: preIntensity - postIntensity,
        },
      });
      toast.success('Session saved. well done');
      setPhase('saved');
    } catch {
      toast.error('Could not save');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setPhase('setup');
    setUrgeDescription('');
    setPreIntensity(6);
    setPostIntensity(6);
    setElapsed(0);
  };

  const pct = elapsed / TOTAL_SECONDS;
  const timeLeft = TOTAL_SECONDS - elapsed;

  if (phase === 'saved') {
    const reduction = preIntensity - postIntensity;
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto" />
          <h3 className="text-lg font-semibold">You surfed the wave.</h3>
          {reduction > 0 ? (
            <p className="text-muted-foreground">
              Urge intensity dropped <span className="font-semibold text-green-600">{reduction} points</span>. That's your nervous system proving it can ride it out.
            </p>
          ) : (
            <p className="text-muted-foreground">You stayed with the discomfort without acting on it. That is the practice.</p>
          )}
          <Button variant="outline" onClick={reset} className="gap-2">
            <RotateCcw className="h-4 w-4" /> Start a new session
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (phase === 'post-rate') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">After the wave. how intense is the urge now?</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-muted-foreground">
            You surfed for {formatTime(elapsed)}. Rate your urge intensity now.
          </p>
          <div className="space-y-3">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>0. Gone</span><span>10. Overwhelming</span>
            </div>
            <Slider value={[postIntensity]} onValueChange={([v]) => setPostIntensity(v)} min={0} max={10} step={1} className="py-2" />
            <div className="text-center text-3xl font-bold text-foreground">{postIntensity}</div>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? 'Saving…' : 'Save & finish'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (phase === 'surfing'