import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { mainButton, quietButton, StepActions, stepInput, stepLabel } from '@/components/layout/StepParts';
import { StepScreen } from '@/components/tools/real/Parts';
import { useToolFrame } from '@/components/tools/toolFrame';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { saveToolEntry } from '@/lib/toolEntry';
import { notifySaved } from '@/lib/notifySaved';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Phase = 'setup' | 'surfing' | 'after' | 'saved';
type After = 'better' | 'same' | 'worse';

const TOTAL_SECONDS = 15 * 60;

const PROMPTS: { atSecond: number; text: string }[] = [
  { atSecond: 0, text: 'The urge has started. Take a slow breath. You don\'t have to act on it.' },
  { atSecond: 180, text: 'Notice where you feel this in your body. Is it tension? Heat? Restlessness? Just observe.' },
  { atSecond: 360, text: 'Urges are like waves. They build, peak, and pass. You are the shore, not the wave.' },
  { atSecond: 540, text: 'Observe the urge without judging it. It is information, not a command.' },
  { atSecond: 720, text: 'You\'re past the halfway point. Many urges peak between 5–10 minutes. Notice if it\'s shifting.' },
  { atSecond: 900, text: 'You are not your urge. There is space between the feeling and the action. You are in that space.' },
];

/** The urge drawn as a wave that settles as the minutes pass. */
function Wave({ passed }: { passed: number }) {
  const height = 20 - 14 * passed;
  const wave = (top: number, h: number) => `M0,${top} C50,${top - h} 100,${top - h} 150,${top} S250,${top + h} 300,${top} S400,${top - h} 450,${top} S550,${top + h} 600,${top} L600,80 L0,80 Z`;
  return (
    <div className="mt-6 h-24 overflow-hidden rounded-[22px] bg-forest/5" aria-hidden="true">
      <svg viewBox="0 0 450 80" preserveAspectRatio="none" className="h-full w-full text-forest dark:text-sage">
        <path d={wave(40, height)} fill="currentColor" opacity="0.14" />
        <path d={wave(50, height * 0.7)} fill="currentColor" opacity="0.22" />
      </svg>
    </div>
  );
}

function formatTime(s: number) {
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export function UrgeSurfingTimer() {
  const { t } = useTranslation(['tools', 'moments']);
  const { user } = useAuth();
  const [phase, setPhase] = useState<Phase>('setup');
  const [urge, setUrge] = useState('');
  const [after, setAfter] = useState<After | null>(null);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [saving, setSaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useToolFrame(phase === 'setup' ? 'intro' : phase === 'saved' ? 'done' : 'steps', phase === 'surfing' || phase === 'after');

  const promptIndex = PROMPTS.reduce((best, p, i) => (p.atSecond <= elapsed ? i : best), 0);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= TOTAL_SECONDS) {
          setRunning(false);
          setPhase('after');
          return TOTAL_SECONDS;
        }
        return e + 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const start = () => {
    setElapsed(0);
    setRunning(true);
    setPhase('surfing');
  };

  const endEarly = () => {
    setRunning(false);
    setPhase('after');
  };

  const answer = async (value: After) => {
    if (!user || saving) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'urge_surfing',
        entryData: { urge_description: urge.trim(), mood_after: value, duration_s: elapsed },
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      if (urge.trim()) {
        void import('@/lib/memory').then(({ rememberFromText }) =>
          rememberFromText({ text: `Urge: ${urge.trim()}. After surfing it they felt: ${value}`, source_type: 'tool_entry' }),
        );
      }
      notifySaved(t('urgeSurfingTimer.toastSaved', 'Session saved. Well done'));
      setAfter(value);
      setPhase('saved');
    } catch {
      toast({ title: t('urgeSurfingTimer.toastSaveFailed', 'Could not save'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setRunning(false);
    setPhase('setup');
    setUrge('');
    setAfter(null);
    setElapsed(0);
  };

  if (phase === 'surfing') {
    return (
      <StepScreen onBack={() => { setRunning(false); setPhase('setup'); }} title={t('urgeSurfingTimer.activeTitle', 'Urge Surfing')}>
        <p className="mt-4 font-display text-[44px] leading-none tabular-nums text-forest dark:text-foreground">{formatTime(TOTAL_SECONDS - elapsed)}</p>
        <Wave passed={elapsed / TOTAL_SECONDS} />
        <p aria-live="polite" className="mt-6 font-display text-[22px] leading-[1.4] text-foreground">{t(`urgeSurfingTimer.prompts.p${promptIndex}`, PROMPTS[promptIndex].text)}</p>
        <StepActions>
          <button type="button" className={mainButton} onClick={() => setRunning((r) => !r)}>{running ? t('urgeSurfingTimer.pause', 'Pause') : t('urgeSurfingTimer.resume', 'Resume')}</button>
          <button type="button" className={quietButton} onClick={endEarly}>{t('urgeSurfingTimer.endEarly', 'End early')}</button>
        </StepActions>
      </StepScreen>
    );
  }

  if (phase === 'after') {
    return (
      <StepScreen onBack={() => setPhase('surfing')} title={t('moments:reflection.howAreYouNow')}>
        <div className="mt-6 space-y-3">
          <button type="button" className={quietButton} onClick={() => void answer('better')} disabled={saving}>{t('moments:reflection.better')}</button>
          <button type="button" className={quietButton} onClick={() => void answer('same')} disabled={saving}>{t('moments:reflection.sameCard')}</button>
          <button type="button" className={quietButton} onClick={() => void answer('worse')} disabled={saving}>{t('moments:reflection.worse')}</button>
        </div>
      </StepScreen>
    );
  }

  if (phase === 'saved') {
    return (
      <StepScreen onBack={reset} title={after === 'worse' ? t('moments:reflection.worseTitle') : t('urgeSurfingTimer.surfedTheWave', 'You surfed the wave.')}>
        {after !== 'worse' && <p className="mt-2.5 text-[17px] leading-relaxed text-muted-foreground">{t('urgeSurfingTimer.stayedWithDiscomfort', 'You stayed with the discomfort without acting on it. That is the practice.')}</p>}
        {after !== 'better' && <div className="mt-4"><ToolkitMomentSuggestionLink toolType="urge_surfing" /></div>}
        {urge.trim() && <div className="mt-4"><SaveAsMomentButton text={urge.trim()} /></div>}
        <StepActions>
          <button type="button" className={after === 'better' ? quietButton : mainButton} onClick={reset}>{t('urgeSurfingTimer.startNewSession', 'Start a new session')}</button>
          {after === 'worse' && <CrisisSupportLink footer className="text-center" />}
        </StepActions>
      </StepScreen>
    );
  }

  return (
    <div className="px-1">
      <p className="text-[17px] leading-relaxed text-foreground">{t('urgeSurfingTimer.howItWorksDesc')}</p>
      <label htmlFor="urge" className={cn(stepLabel, 'mt-6 block')}>{t('urgeSurfingTimer.whatUrge', 'What urge are you experiencing?')}</label>
      <Input id="urge" className={cn(stepInput, 'mt-2')} placeholder={t('urgeSurfingTimer.urgePlaceholder', 'e.g. Urge to drink, urge to scroll, urge to isolate…')} value={urge} onChange={(e) => setUrge(e.target.value)} />
      <button type="button" className={cn(mainButton, 'mt-6')} onClick={start}>{t('urgeSurfingTimer.startSurf', 'Start 15-min urge surf')}</button>
    </div>
  );
}
