import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useRef } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { mainButton, quietButton, StepActions } from '@/components/layout/StepParts';
import { Slider } from '@/components/ui/slider';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { BreathingVisual } from '@/components/BreathingVisual';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';
import { StepScreen } from '@/components/tools/real/Parts';
import { useToolFrame } from '@/components/tools/toolFrame';
import { cn } from '@/lib/utils';

type TIPPTechnique = 'temperature' | 'intense-exercise' | 'paced-breathing' | 'progressive-muscle';
type Phase = 'select' | 'pre-rate' | 'active' | 'post-rate' | 'saved';

const TECHNIQUES: {
  id: TIPPTechnique;
  label: string;
  letter: string;
  tagline: string;
  steps: string[];
  hasDuration: boolean;
  durationSeconds?: number;
}[] = [
  {
    id: 'temperature',
    letter: 'T',
    label: 'Temperature',
    tagline: 'Cool water to slow things down',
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
    tagline: 'Burn off emotional energy',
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
    tagline: 'Activate your calming system',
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
    tagline: 'Release stored tension group by group',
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

  useToolFrame(phase === 'select' ? 'intro' : phase === 'saved' ? 'done' : 'steps');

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

  const slider = (value: number, onChange: (v: number) => void, label: string) => (
    <div className="mt-8">
      <p className="text-center font-display text-[72px] leading-none tabular-nums text-forest dark:text-foreground">{value}</p>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={0} max={10} step={1} className="mt-6 py-2" aria-label={label} />
      <div className="mt-2 flex justify-between text-[14.5px] text-muted-foreground">
        <span>{t('tippSkillTool.scaleNone')}</span><span>{t('tippSkillTool.scaleUnbearable')}</span>
      </div>
    </div>
  );

  if (phase === 'pre-rate' && technique) {
    return (
      <StepScreen onBack={reset} title={t('tippSkillTool.preRateTitle')}>
        <p className="mt-2.5 text-[17px] leading-relaxed text-muted-foreground">{t('tippSkillTool.helpsMeasure', { label: techniqueLabel })}</p>
        {slider(preRating, setPreRating, t('tippSkillTool.preRateTitle'))}
        <StepActions>
          <button type="button" className={mainButton} onClick={startTechnique}>{t('tippSkillTool.begin', { label: techniqueLabel })}</button>
        </StepActions>
      </StepScreen>
    );
  }

  if (phase === 'active' && technique) {
    const last = currentStep >= activeSteps.length - 1;
    return (
      <StepScreen onBack={() => { setTimerRunning(false); setPhase('pre-rate'); }} title={techniqueLabel}>
        {technique.hasDuration && (
          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="font-display text-[44px] leading-none tabular-nums text-forest dark:text-foreground">{formatTime(timeLeft)}</span>
            <button type="button" className={cn(quietButton, 'w-auto shrink-0 whitespace-nowrap px-7')} onClick={() => setTimerRunning((r) => !r)}>
              {timerRunning ? t('tippSkillTool.pause') : t('tippSkillTool.start')}
            </button>
          </div>
        )}
        {technique.id === 'paced-breathing' && (
          <div className="flex flex-col items-center py-4">
            <BreathingVisual phase={breathPhase} inhaleSeconds={4} holdSeconds={1} exhaleSeconds={6} restSize={110} activeSize={150}>
              <span className="text-[14.5px] font-medium text-foreground">
                {breathPhase === 'inhale' ? t('tippSkillTool.breatheIn', 'Breathe in') : breathPhase === 'hold' ? t('tippSkillTool.breatheHold', 'Hold') : t('tippSkillTool.breatheOut', 'Breathe out')}
              </span>
            </BreathingVisual>
          </div>
        )}
        <ol className="mt-5 space-y-1.5">
          {activeSteps.map((step, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setCurrentStep(i)}
                aria-current={i === currentStep ? 'step' : undefined}
                className={cn('flex w-full items-start gap-3.5 rounded-[18px] px-3.5 py-3 text-left text-[16px] leading-[1.5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring', i === currentStep ? 'border border-card-border bg-card text-foreground' : 'border border-transparent text-muted-foreground')}
              >
                <span className={cn('mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold', i <= currentStep ? 'bg-forest text-background' : 'bg-muted text-muted-foreground')}>
                  {i < currentStep ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}
                </span>
                {step}
              </button>
            </li>
          ))}
        </ol>
        <StepActions>
          <button type="button" className={mainButton} onClick={() => (last ? setPhase('post-rate') : setCurrentStep((n) => n + 1))}>
            {last ? t('tippSkillTool.doneRate') : t('tippSkillTool.nextStep')}
          </button>
        </StepActions>
      </StepScreen>
    );
  }

  if (phase === 'post-rate') {
    return (
      <StepScreen onBack={() => setPhase('active')} title={t('tippSkillTool.postRateTitle')}>
        {slider(postRating, setPostRating, t('tippSkillTool.postRateTitle'))}
        <StepActions>
          <button type="button" className={mainButton} onClick={handleSave} disabled={saving}>{saving ? t('tippSkillTool.saving') : t('tippSkillTool.saveFinish')}</button>
        </StepActions>
      </StepScreen>
    );
  }

  if (phase === 'saved') {
    const reduction = preRating - postRating;
    return (
      <StepScreen onBack={reset} title={t('tippSkillTool.sessionRecorded')}>
        <p role="status" className="mt-2.5 text-[17px] leading-relaxed text-foreground">
          {reduction > 0 ? t('tippSkillTool.distressDropped', { points: reduction }) : t('tippSkillTool.savedGeneric')}
        </p>
        <div className="mt-4"><ToolkitMomentSuggestionLink toolType="tipp_skill" /></div>
        <StepActions>
          <button type="button" className={quietButton} onClick={reset}>{t('tippSkillTool.useAnotherTechnique')}</button>
        </StepActions>
      </StepScreen>
    );
  }

  return (
    <ul className="divide-y divide-card-border px-1">
      {TECHNIQUES.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => { setSelected(item.id); setPhase('pre-rate'); }}
            className="flex w-full items-center gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest/10 font-display text-[20px] text-forest dark:text-foreground" aria-hidden="true">{item.letter}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-[17px] font-semibold leading-snug text-foreground">{t(`tippSkillTool.techniques.${item.id}.label`, item.label)}</span>
              <span className="mt-0.5 block text-[14.5px] leading-snug text-muted-foreground">{t(`tippSkillTool.techniques.${item.id}.tagline`, item.tagline)}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
