import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useRef } from 'react';
import { Waves, Play, Pause, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';
import { CompletionCheck } from '@/components/CompletionCheck';
import { useSay } from '@/i18n/plain';

type Phase = 'setup' | 'surfing' | 'post-rate' | 'saved';

const TOTAL_SECONDS = 15 * 60;

const PROMPTS: { atSecond: number; text: string }[] = [
  { atSecond: 0, text: 'The urge has started. Take a slow breath. You don\'t have to act on it.' },
  { atSecond: 180, text: 'Notice where you feel this in your body. Is it tension? Heat? Restlessness? Just observe.' },
  { atSecond: 360, text: 'Urges are like waves. They build, peak, and pass. You are the shore, not the wave.' },
  { atSecond: 540, text: 'Observe the urge without judging it. It is information, not a command.' },
  { atSecond: 720, text: 'You\'re past the halfway point. Many urges peak between 5–10 minutes. Notice if it\'s shifting.' },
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
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('setup');
  const [urgeDescription, setUrgeDescription] = useState('');
  const [preIntensity, setPreIntensity] = useState(6);
  const [postIntensity, setPostIntensity] = useState(6);
  const [postIntensityTouched, setPostIntensityTouched] = useState(false);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const visiblePrompt = t(`urgeSurfingTimer.prompts.p${currentPromptIndex}`, PROMPTS[currentPromptIndex].text);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setElapsed(e => {
          const next = e + 1;
          if (next >= TOTAL_SECONDS) {
            setRunning(false);
            setPostIntensity(preIntensity);
            setPostIntensityTouched(false);
            setPhase('post-rate');
            return TOTAL_SECONDS;
          }
          // Check if a new prompt should appear
          const nextPromptIdx = PROMPTS.reduce((best, p, i) => p.atSecond <= next ? i : best, 0);
          if (nextPromptIdx >= 0 && nextPromptIdx !== currentPromptIndex) {
            setCurrentPromptIndex(nextPromptIdx);
          }
          return next;
        });
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, currentPromptIndex, preIntensity]);

  const startSurfing = () => {
    setElapsed(0);
    setCurrentPromptIndex(0);
    setRunning(true);
    setPhase('surfing');
  };

  const endEarly = () => {
    setRunning(false);
    setPostIntensity(preIntensity);
    setPostIntensityTouched(false);
    setPhase('post-rate');
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'urge_surfing',
        entryData: {
          urge_description: urgeDescription,
          pre_intensity: preIntensity,
          post_intensity: postIntensity,
          duration_s: elapsed,
          reduction: preIntensity - postIntensity,
        },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: `Urge: ${urgeDescription.trim()} — intensity ${preIntensity}/10 before, ${postIntensity}/10 after surfing it`, source_type: 'tool_entry' })
      );
      notifySaved(t('urgeSurfingTimer.toastSaved', 'Session saved. Well done'));
      setPhase('saved');
    } catch {
      toast({ title: t('urgeSurfingTimer.toastSaveFailed', 'Could not save'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setPhase('setup');
    setUrgeDescription('');
    setPreIntensity(6);
    setPostIntensity(6);
    setPostIntensityTouched(false);
    setElapsed(0);
  };

  const pct = elapsed / TOTAL_SECONDS;
  const timeLeft = TOTAL_SECONDS - elapsed;

  if (phase === 'saved') {
    const reduction = preIntensity - postIntensity;
    return (
      <Card>
        <CardContent className="p-8 text-center space-y-4">
          <CompletionCheck size={48} className="mx-auto text-green-500" label={t('urgeSurfingTimer.surfedTheWave', 'You surfed the wave.')} />
          <h3 className="text-lg font-semibold">{t('urgeSurfingTimer.surfedTheWave', 'You surfed the wave.')}</h3>
          {reduction > 0 ? (
            <p className="text-muted-foreground">
              {t('urgeSurfingTimer.intensityDropped', "Urge intensity dropped {{points}} points. That's your nervous system proving it can ride it out.", { points: reduction })}
            </p>
          ) : (
            <p className="text-muted-foreground">{t('urgeSurfingTimer.stayedWithDiscomfort', 'You stayed with the discomfort without acting on it. That is the practice.')}</p>
          )}
          <Button variant="outline" onClick={reset} className="gap-2">
            <RotateCcw className="h-4 w-4" /> {t('urgeSurfingTimer.startNewSession', 'Start a new session')}
          </Button>
          <div className="flex justify-center">
            <SaveAsMomentButton
              text={say('Urge: {{urgeDescription}} — intensity {{preIntensity}}/10 before, {{postIntensity}}/10 after surfing it', { urgeDescription: urgeDescription.trim(), preIntensity, postIntensity })}
            />
          </div>
          <ToolkitMomentSuggestionLink toolType="urge_surfing" />
        </CardContent>
      </Card>
    );
  }

  if (phase === 'post-rate') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t('urgeSurfingTimer.postRateTitle', 'After the wave. How intense is the urge now?')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-muted-foreground">
            {t('urgeSurfingTimer.surfedFor', 'You surfed for {{time}}. Rate your urge intensity now.', { time: formatTime(elapsed) })}
          </p>
          <div className="space-y-3">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>{t('urgeSurfingTimer.gone', '0. Gone')}</span><span>{t('urgeSurfingTimer.overwhelming', '10. Overwhelming')}</span>
            </div>
            <Slider
              value={[postIntensity]}
              onValueChange={([v]) => { setPostIntensity(v); setPostIntensityTouched(true); }}
              min={0}
              max={10}
              step={1}
              className="py-2"
              aria-label={t('urgeSurfingTimer.postRateTitle', 'After the wave. How intense is the urge now?')}
            />
            <div className="text-center text-3xl font-bold text-foreground">{postIntensity}</div>
            {!postIntensityTouched && (
              <p className="text-xs text-center text-muted-foreground">{t('urgeSurfingTimer.moveSlider', 'Move the slider to rate how it feels now.')}</p>
            )}
          </div>
          <Button onClick={handleSave} disabled={saving || !postIntensityTouched} className="w-full">
            {saving ? t('urgeSurfingTimer.saving', 'Saving…') : t('urgeSurfingTimer.saveFinish', 'Save & finish')}
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (phase === 'surfing') {
    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Waves className="h-5 w-5 text-blue-500" />
              {t('urgeSurfingTimer.activeTitle', 'Urge Surfing')}
            </CardTitle>
            <span className="text-xl font-mono font-bold text-foreground">{formatTime(timeLeft)}</span>
          </div>
          {/* Wave progress bar */}
          <div className="h-2 bg-muted rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-primary rounded-full transition-all duration-1000"
              style={{ width: `${pct * 100}%` }}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <WaveAnimation intensity={Math.max(1, preIntensity - Math.floor(elapsed / 90))} />

          {/* Floating prompt */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border min-h-[4rem] flex items-center">
            <p className="text-sm text-foreground italic leading-relaxed">{visiblePrompt}</p>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => setRunning(r => !r)} variant="outline" className="flex-1 gap-2">
              {running ? <><Pause className="h-4 w-4" /> {t('urgeSurfingTimer.pause', 'Pause')}</> : <><Play className="h-4 w-4" /> {t('urgeSurfingTimer.resume', 'Resume')}</>}
            </Button>
            <Button onClick={endEarly} variant="ghost" className="text-muted-foreground">
              {t('urgeSurfingTimer.endEarly', 'End early')}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Setup phase
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Waves className="h-5 w-5 text-blue-500" />
          {t('urgeSurfingTimer.title', 'Urge Surfing Timer')}
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          {t('urgeSurfingTimer.description', 'Urges peak and pass in 15–20 minutes. This tool guides you through surfing the wave rather than acting on it.')}
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <ToolHowToCard howTo={{
          summary: t('urgeSurfingTimer.howItWorksDesc', 'You observe the urge like a wave. Without fighting it or giving in. Guided prompts appear every 3 minutes to help you stay present. Most urges lose their peak intensity within 15 minutes.'),
          steps: t('urgeSurfingTimer.howToSteps', { returnObjects: true }) as string[],
        }} />

        <div className="space-y-2">
          <label className="text-sm font-medium">{t('urgeSurfingTimer.whatUrge', 'What urge are you experiencing?')}</label>
          <Input
            placeholder={t('urgeSurfingTimer.urgePlaceholder', 'e.g. Urge to drink, urge to scroll, urge to isolate…')}
            value={urgeDescription}
            onChange={e => setUrgeDescription(e.target.value)}
          />
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">{t('urgeSurfingTimer.howIntenseNow', 'How intense is it right now? ({{intensity}}/10)', { intensity: preIntensity })}</label>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{t('urgeSurfingTimer.barelyNoticeable', '0. Barely noticeable')}</span><span>{t('urgeSurfingTimer.overwhelming', '10. Overwhelming')}</span>
          </div>
          <Slider value={[preIntensity]} onValueChange={([v]) => setPreIntensity(v)} min={0} max={10} step={1} className="py-2" aria-label={t('urgeSurfingTimer.howIntenseNow', 'How intense is it right now? ({{intensity}}/10)', { intensity: preIntensity })} />
        </div>

        <Button onClick={startSurfing} disabled={!urgeDescription.trim()} className="w-full gap-2">
          <Waves className="h-4 w-4" /> {t('urgeSurfingTimer.startSurf', 'Start 15-min urge surf')}
        </Button>
      </CardContent>
    </Card>
  );
}
