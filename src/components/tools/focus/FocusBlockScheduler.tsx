import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Brain, Play, Pause, RotateCcw, Plus, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { CompletionCheck } from '@/components/CompletionCheck';
import { ToolkitMomentSuggestionLink } from '@/components/tools/ToolkitMomentSuggestionLink';
import { useSay } from '@/i18n/plain';

type BlockPhase = 'setup' | 'running' | 'done';

interface Distraction {
  text: string;
  at: number; // seconds elapsed when distraction was logged
}

const DURATIONS = [
  { label: '25 min', seconds: 1500 },
  { label: '45 min', seconds: 2700 },
  { label: '60 min', seconds: 3600 },
];

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
}

function CircleProgress({ pct, timeLeft }: { pct: number; timeLeft: number }) {
  const r = 60;
  const circ = 2 * Math.PI * r;
  const dash = circ * (1 - pct);
  return (
    <div className="relative flex items-center justify-center w-36 h-36 mx-auto">
      <svg className="absolute inset-0 -rotate-90" width="144" height="144">
        <circle cx="72" cy="72" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <circle
          cx="72" cy="72" r={r} fill="none"
          stroke="hsl(var(--primary))" strokeWidth="8"
          strokeDasharray={`${circ}`}
          strokeDashoffset={dash}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <span className="text-2xl font-mono font-bold text-foreground">{formatTime(timeLeft)}</span>
    </div>
  );
}

export function FocusBlockScheduler() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [phase, setPhase] = useState<BlockPhase>('setup');
  const [task, setTask] = useState('');
  const [selectedDuration, setSelectedDuration] = useState(1500);
  const [timeLeft, setTimeLeft] = useState(1500);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [distractions, setDistractions] = useState<Distraction[]>([]);
  const [newDistraction, setNewDistraction] = useState('');
  const [focusRating, setFocusRating] = useState(7);
  const [completed, setCompleted] = useState('');
  const [saving, setSaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [startTime, setStartTime] = useState<number>(selectedDuration);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { setRunning(false); setPhase('done'); return 0; }
          return t - 1;
        });
        setElapsed(e => e + 1);
      }, 1000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const startBlock = () => {
    setTimeLeft(selectedDuration);
    setStartTime(selectedDuration);
    setElapsed(0);
    setDistractions([]);
    setRunning(true);
    setPhase('running');
  };

  const togglePause = () => setRunning(r => !r);

  const logDistraction = () => {
    if (!newDistraction.trim()) return;
    setDistractions(d => [...d, { text: newDistraction.trim(), at: elapsed }]);
    setNewDistraction('');
  };

  const endEarly = () => {
    setRunning(false);
    setPhase('done');
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const entryData = {
        task,
        planned_duration_s: selectedDuration,
        actual_duration_s: elapsed,
        distractions,
        distraction_count: distractions.length,
        focus_rating: focusRating,
        completed_output: completed,
      };
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'focus_block',
        entryData,
        completedAt: new Date().toISOString(),
      });
      if (error) throw error;
      if (completed.trim()) {
        import('@/lib/memory').then(({ rememberFromText }) =>
          rememberFromText({ text: `Focused on: ${task.trim() || say('a task')} — got done: ${completed.trim()}`, source_type: 'tool_entry' })
        );
      }
      notifySaved(t('focusBlock.toastSavedTitle'));
      // Reset
      setPhase('setup');
      setTask('');
      setDistractions([]);
      setFocusRating(7);
      setCompleted('');
    } catch {
      toast({ title: t('focusBlock.toastSaveFailedTitle'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const pct = phase === 'running' ? (startTime - timeLeft) / startTime : 0;

  return (
    <Card>
      <AnimatePresence mode="wait">
      {phase === 'done' && (
        <SoftTransition key="done">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <CompletionCheck size={24} className="text-green-500" />
            {say('Focus block complete')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="text-xl font-bold text-foreground">{formatTime(elapsed)}</div>
              <div className="text-xs text-muted-foreground">{t('focusBlock.focusTime')}</div>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="text-xl font-bold text-foreground">{distractions.length}</div>
              <div className="text-xs text-muted-foreground">{t('focusBlock.distractions')}</div>
            </div>
          </div>

          {distractions.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-2">{say('Distractions logged (review & decide to act later):')}</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {distractions.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs bg-muted/30 rounded px-2 py-1">
                    <span className="text-muted-foreground shrink-0">@{formatTime(d.at)}</span>
                    <span>{d.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-medium">{say('What did you get done?')}</label>
            <Input
              placeholder={t('focusBlock.completedPlaceholder')}
              value={completed}
              onChange={e => setCompleted(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{say('Focus quality: {{focusRating}}/10', { focusRating })}</span>
            </div>
            <Slider value={[focusRating]} onValueChange={([v]) => setFocusRating(v)} min={1} max={10} step={1} aria-label={say('Focus quality')} />
          </div>

          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1">
              {saving ? say('Saving…') : say('Save session')}
            </Button>
            <Button variant="outline" onClick={() => setPhase('setup')} className="gap-2">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          <ToolkitMomentSuggestionLink toolType="focus_block" />
        </CardContent>
        </SoftTransition>
      )}

      {phase === 'running' && (
        <SoftTransition key="running">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="truncate">{task || say('Focus block')}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <CircleProgress pct={pct} timeLeft={timeLeft} />

          <div className="flex justify-center gap-3">
            <Button onClick={togglePause} variant="outline" size="lg" className="gap-2 px-6">
              {running ? <><Pause className="h-5 w-5" /> {say('Pause')}</> : <><Play className="h-5 w-5" /> {say('Resume')}</>}
            </Button>
            <Button onClick={endEarly} variant="ghost" size="lg" className="text-muted-foreground">
              {say('End early')}
            </Button>
          </div>

          {/* Distraction catcher */}
          <div className="border border-dashed border-border rounded-lg p-3 space-y-2">
            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" />
              {say('Distraction? Log it here, and keep working.')}
            </p>
            <div className="flex gap-2">
              <Input
                placeholder={t('focusBlock.distractionPlaceholder')}
                value={newDistraction}
                onChange={e => setNewDistraction(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && logDistraction()}
                className="text-sm h-8"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={logDistraction}
                className="shrink-0 h-8 px-3"
                aria-label={t('focusBlock.logDistractionAriaLabel', 'Log distraction')}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {distractions.length > 0 && (
              <Badge variant="secondary" className="text-xs">{say('{{number}} logged', { number: distractions.length })}</Badge>
            )}
          </div>
        </CardContent>
        </SoftTransition>
      )}

      {phase === 'setup' && (
        <SoftTransition key="setup">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            {say('Focus Block Scheduler')}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {say('Set a task and a time block. Distractions get logged, not acted on, so you stay in flow.')}
          </p>
        </CardHeader>
        <CardContent className="space-y-5">
          <ToolHowToCard howTo={{
            summary: t('focusBlock.howToSummary'),
            steps: t('focusBlock.howToSteps', { returnObjects: true }) as string[],
          }} />
          <div className="space-y-2">
            <label className="text-sm font-medium">{say('What are you working on?')}</label>
            <Input
              placeholder={say('e.g. Write report introduction, Study chapter 3…')}
              value={task}
              onChange={e => setTask(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t('focusBlock.durationLabel')}</label>
            <div className="flex gap-2">
              {DURATIONS.map(d => (
                <button
                  key={d.seconds}
                  onClick={() => setSelectedDuration(d.seconds)}
                  className={`flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    selectedDuration === d.seconds
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:border-primary/40 hover:bg-muted/50'
                  }`}
                >
                  {say(d.label)}
                </button>
              ))}
            </div>
          </div>

          <Button onClick={startBlock} disabled={!task.trim()} className="w-full gap-2">
            <Play className="h-4 w-4" /> {say('Start focus block')}
          </Button>
        </CardContent>
        </SoftTransition>
      )}
      </AnimatePresence>
    </Card>
  );
}
