import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Thermometer, Zap, Wind, Waves, ChevronRight, RotateCcw, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { BreathingVisual } from '@/components/BreathingVisual';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { CompletionCheck } from '@/components/CompletionCheck';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';

type TIPPTechnique = 'temperature' | 'intense-exercise' | 'paced-breathing' | 'progressive-muscle';
type Phase = 'select' | 'pre-rate' | 'active' | 'post-rate' | 'saved';

const TECHNIQUES: {
  id: TIPPTechnique;
  label: string;
  letter: string;
  icon: React.ComponentType<{ className?: string }>;
  tagline: string;
  color: string;
  steps: string[];
  hasDuration: boolean;
  durationSeconds?: number;
}[] = [
  {
    id: 'temperature',
    letter: 'T',
    label: 'Temperature',
    icon: Thermometer,
    tagline: 'Cool water to slow things down',
    color: 'text-blue-500',
    steps: [
      "First, a check: skip this technique if you have a heart condition, low blood pressure, an eating disorder, or a condition affected by cold, unless your doctor has said it is safe.",
      "Fill a bowl with cool water, or use a cool, damp cloth or a cold pack wrapped in a cloth.",
      "Lean forward and hold the cool water or cloth to your face, around your eyes and cheeks, for 15 to 30 seconds. Keep breathing normally; there is no need to hold your breath.",
      "Notice the cool sensation. For many people it slows the heart and takes the edge off strong emotion.",
      "Rest, then repeat once or twice if it helps.",
    ],
    hasDuration: false,
  },
  {
    id: 'intense-exercise',
    letter: 'I',
    label: 'Intense exercise',
    icon: Zap,
    tagline: 'Burn off emotional energy',
    color: 'text-orange-500',
    steps: [
      "Choose a movement that feels safe for your body: brisk walking, climbing stairs, dancing, or running on the spot.",
      "Move briskly enough that your heart rate rises, for a few minutes or up to 20 if comfortable.",
      "Focus on your breath and body, not the emotion.",
      "Afterwards, slow down gradually, stretch and drink some water.",
      "Stop straight away if you feel chest pain, faintness or unusual breathlessness, and seek medical help if it does not settle.",
    ],
    hasDuration: true,
    durationSeconds: 300,
  },
  {
    id: 'paced-breathing',
    letter: 'P',
    label: 'Paced Breathing',
    icon: Wind,
    tagline: 'Activate your calming system',
    color: 'text-green-500',
    steps: [
      'Sit or lie in a comfortable position.',
      'Inhale slowly through your nose for 4 counts.',
      'Hold for 1 count.',
      'Exhale slowly through your mouth for 6 counts.',
      'The exhale must be longer than the inhale. This activates your parasympathetic system.',
      'Repeat for at least 2 minutes.',
    ],
    hasDuration: true,
    durationSeconds: 120,
  },
  {
    id: 'progressive-muscle',
    letter: 'P',
    label: 'Progressive Muscle Relaxation',
    icon: Waves,
    tagline: 'Release stored tension group by group',
    color: 'text-purple-500',
    steps: [
      'Start at your feet. Tense them as tight as possible for 10 seconds.',
      'Release suddenly and notice the relaxation. Breathe.',
      'Move to your calves, then thighs, then abdomen.',
      'Continue: hands → forearms → shoulders → face.',
      'End by tensing your whole body at once, then releasing completely.',
      'Rest in the relaxation for 1–2 minutes.',
    ],
    hasDuration: true,
    durationSeconds: 480,
  },
];

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function TIPPSkillTool() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('select');
  const [selected, setSelected] = useState<TIPPTechnique | null>(null);
  const [preRating, setPreRating] = useState(5);
  const [postRating, setPostRating] = useState(5);
  const [currentStep, setCurrentStep] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const technique = TECHNIQUES.find(t => t.id === selected);

  useEffect(() => {
    if (timerRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (timeLeft === 0 && timerRunning) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- countdown reaching zero stops the setInterval subscription managed by this same effect
      setTimerRunning(false);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning, timeLeft]);

  // Paced-breathing visual: inhale 4s / hold 1s / exhale 6s, matching the
  // technique's own instructions. Only cycles while that technique's timer
  // is running; chains itself forward one phase at a time.
  useEffect(() => {
    if (!(selected === 'paced-breathing' && timerRunning)) return;
    const PHASE_MS = { inhale: 4000, hold: 1000, exhale: 6000 } as const;
    const id = window.setTimeout(() => {
      setBreathPhase(p => (p === 'inhale' ? 'hold' : p === 'hold' ? 'exhale' : 'inhale'));
    }, PHASE_MS[breathPhase]);
    return () => window.clearTimeout(id);
  }, [selected, timerRunning, breathPhase]);

  const startTechnique = () => {
    if (!technique) return;
    setCurrentStep(0);
    if (technique.hasDuration && technique.durationSeconds) {
      setTimeLeft(technique.durationSeconds);
      setTimerRunning(false);
    }
    setBreathPhase('inhale');
    setPhase('active');
  };

  const handleSave = async () => {
    if (!user || !selected) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'tipp_skill',
        entryData: {
          technique: selected,
          pre_distress: preRating,
          post_distress: postRating,
          reduction: preRating - postRating,
        },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      notifySaved(t('tippSkillTool.toastSaved', 'TIPP session saved'));
      setPhase('saved');
    } catch {
      toast({ title: t('tippSkillTool.toastSaveFailed', 'Could not save. Try again'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setPhase('select');
    setSelected(null);
    setPreRating(5);
    setPostRating(5);
    setCurrentStep(0);
    setTimerRunning(false);
    setBreathPhase('inhale');
  };

  const techniqueLabel = technique ? t(`tippSkillTool.techniques.${technique.id}.label`, technique.label) : '';
  const activeSteps = technique
    ? (t(`tippSkillTool.techniques.${technique.id}.steps`, { returnObjects: true, defaultValue: technique.steps }) as string[])
    : [];

  return (
    <Card>
      <AnimatePresence mode="wait">
        {phase === 'saved' && (() => {
          const reduction = preRating - postRating;
          return (
            <SoftTransition key="saved">
              <CardContent className="p-8 text-center space-y-4">
                <CompletionCheck size={48} className="mx-auto text-green-500" label={t('tippSkillTool.sessionRecorded', 'Session recorded')} />
                <h3 className="text-lg font-semibold">{t('tippSkillTool.sessionRecorded', 'Session recorded')}</h3>
                {reduction > 0 ? (
                  <p className="text-muted-foreground">
                    {t('tippSkillTool.distressDropped', "Your distress dropped by {{points}} points. That's real regulation.", { points: reduction })}
                  </p>
                ) : (
                  <p className="text-muted-foreground">{t('tippSkillTool.savedGeneric', 'Saved. Consistent practice builds regulation capacity over time.')}</p>
                )}
                <Button variant="outline" onClick={reset} className="gap-2">
                  <RotateCcw className="h-4 w-4" /> {t('tippSkillTool.useAnotherTechnique', 'Use another technique')}
                </Button>
                <ToolkitMomentSuggestionLink toolType="tipp_skill" />
              </CardContent>
            </SoftTransition>
          );
        })()}

        {phase === 'post-rate' && (
          <SoftTransition key="post-rate">
            <CardHeader>
              <CardTitle className="text-base">{t('tippSkillTool.postRateTitle', 'After: How intense is your distress now?')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{t('tippSkillTool.scaleNone', '0. None')}</span><span>{t('tippSkillTool.scaleUnbearable', '10. Unbearable')}</span>
                </div>
                <Slider value={[postRating]} onValueChange={([v]) => setPostRating(v)} min={0} max={10} step={1} className="py-2" aria-label={t('tippSkillTool.postRateTitle', 'After: How intense is your distress now?')} />
                <div className="text-center text-3xl font-bold text-foreground">{postRating}</div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSave} disabled={saving} className="flex-1">
                  {saving ? t('tippSkillTool.saving', 'Saving…') : t('tippSkillTool.saveFinish', 'Save & finish')}
                </Button>
              </div>
            </CardContent>
          </SoftTransition>
        )}

        {phase === 'active' && technique && (
          <SoftTransition key="active">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <technique.icon className={`h-5 w-5 ${technique.color}`} />
                  {techniqueLabel}
                </CardTitle>
                {technique.hasDuration && (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-mono font-bold text-foreground">{formatTime(timeLeft)}</span>
                    <Button size="sm" variant="outline" onClick={() => setTimerRunning(r => !r)}>
                      {timerRunning ? t('tippSkillTool.pause', 'Pause') : t('tippSkillTool.start', 'Start')}
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {technique.id === 'paced-breathing' && (
                <div className="flex flex-col items-center py-2">
                  <BreathingVisual
                    phase={breathPhase}
                    inhaleSeconds={4}
                    holdSeconds={1}
                    exhaleSeconds={6}
                    restSize={100}
                    activeSize={140}
                  >
                    <span className="text-xs font-medium text-foreground">
                      {breathPhase === 'inhale'
                        ? t('tippSkillTool.breatheIn', 'Breathe in')
                        : breathPhase === 'hold'
                          ? t('tippSkillTool.breatheHold', 'Hold')
                          : t('tippSkillTool.breatheOut', 'Breathe out')}
                    </span>
                  </BreathingVisual>
                </div>
              )}
              <div className="space-y-2">
                {activeSteps.map((step, i) => (
                  <div
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      i === currentStep ? 'bg-primary/10 border border-primary/30' : i < currentStep ? 'opacity-50' : 'hover:bg-muted/50'
                    }`}
                  >
                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      i < currentStep ? 'bg-green-500 text-cream' : i === currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    }`}>
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <p className="text-sm">{step}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                {currentStep < technique.steps.length - 1 ? (
                  <Button onClick={() => setCurrentStep(s => s + 1)} className="flex-1 gap-2">
                    {t('tippSkillTool.nextStep', 'Next step')} <ChevronRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button onClick={() => setPhase('post-rate')} className="flex-1">
                    {t('tippSkillTool.doneRate', 'Done. Rate how you feel')}
                  </Button>
                )}
              </div>
            </CardContent>
          </SoftTransition>
        )}

        {phase === 'pre-rate' && technique && (
          <SoftTransition key="pre-rate">
            <CardHeader>
              <CardTitle className="text-base">{t('tippSkillTool.preRateTitle', 'Before you start: Rate your distress')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-sm text-muted-foreground">
                {t('tippSkillTool.helpsMeasure', 'This helps you measure whether the {{label}} technique worked for you.', { label: techniqueLabel })}
              </p>
              <div className="space-y-3">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{t('tippSkillTool.scaleNone', '0. None')}</span><span>{t('tippSkillTool.scaleUnbearable', '10. Unbearable')}</span>
                </div>
                <Slider value={[preRating]} onValueChange={([v]) => setPreRating(v)} min={0} max={10} step={1} className="py-2" aria-label={t('tippSkillTool.preRateTitle', 'Before you start: Rate your distress')} />
                <div className="text-center text-3xl font-bold text-foreground">{preRating}</div>
              </div>
              <Button onClick={startTechnique} className="w-full gap-2">
                {t('tippSkillTool.begin', 'Begin {{label}}', { label: techniqueLabel })} <ChevronRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </SoftTransition>
        )}

        {phase === 'select' && (
          <SoftTransition key="select">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Wind className="h-5 w-5 text-primary" />
                {t('tippSkillTool.title', 'TIPP skill')}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {t('tippSkillTool.description', "TIPP targets your body's physiology to quickly reduce overwhelming emotions. Choose a technique.")}
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <ToolHowToCard foldSummary howTo={{
                summary: t('tippSkillTool.howToSummary'),
                steps: t('tippSkillTool.howToSteps', { returnObjects: true }) as string[],
              }} />
              {TECHNIQUES.map(technique => (
                <button
                  key={technique.id}
                  onClick={() => { setSelected(technique.id); setPhase('pre-rate'); }}
                  className="w-full flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-accent/50 transition-all text-left group"
                >
                  <div className={`h-10 w-10 rounded-full bg-muted flex items-center justify-center shrink-0 font-bold text-lg ${technique.color}`}>
                    {technique.letter}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground">{t(`tippSkillTool.techniques.${technique.id}.label`, technique.label)}</div>
                    <div className="text-xs text-muted-foreground">{t(`tippSkillTool.techniques.${technique.id}.tagline`, technique.tagline)}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </button>
              ))}
            </CardContent>
          </SoftTransition>
        )}
      </AnimatePresence>
    </Card>
  );
}
