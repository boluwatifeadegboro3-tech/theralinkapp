import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check, Wind, Brain, RefreshCw, Zap, Heart, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface SprintDayContentProps {
  dayNumber: number;
  onComplete: (reflection?: string) => void;
  isCompleting: boolean;
}

const dayIcons = [Zap, Wind, Brain, RefreshCw, Zap, Heart, Trophy];

export function SprintDayContent({ dayNumber, onComplete, isCompleting }: SprintDayContentProps) {
  const { t } = useTranslation('dashboard');
  const intensityLabels = [
    t('sprintDayContent.intensityLow'),
    t('sprintDayContent.intensityMedium'),
    t('sprintDayContent.intensityHigh'),
  ];
  const [reflection, setReflection] = useState('');
  const [stressors, setStressors] = useState<{ text: string; intensity: number }[]>([]);
  const [newStressor, setNewStressor] = useState('');
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathCount, setBreathCount] = useState(0);
  const [thoughts, setThoughts] = useState({ automatic: '', balanced: '' });
  const [triggers, setTriggers] = useState<string[]>([]);
  const [newTrigger, setNewTrigger] = useState('');
  const [selfTalk, setSelfTalk] = useState({ critic: '', compassion: '' });

  const Icon = dayIcons[dayNumber - 1] || Zap;

  const handleComplete = () => {
    let reflectionText = reflection;
    if (dayNumber === 1 && stressors.length > 0) {
      reflectionText = stressors.map(s => `${s.text} (${intensityLabels[s.intensity]})`).join('; ') + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 3 && thoughts.automatic) {
      reflectionText = t('sprintDayContent.thoughtPrefix', { thought: thoughts.automatic }) + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 4) {
      reflectionText = t('sprintDayContent.reframedPrefix', { original: thoughts.automatic, reframed: thoughts.balanced }) + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 5 && triggers.length > 0) {
      reflectionText = t('sprintDayContent.triggersPrefix', { triggers: triggers.join(', ') }) + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 6) {
      reflectionText = t('sprintDayContent.criticCompassionPrefix', { critic: selfTalk.critic, compassion: selfTalk.compassion }) + (reflection ? ` | ${reflection}` : '');
    }
    onComplete(reflectionText);
  };

  const startBreathing = () => {
    setBreathingActive(true);
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setBreathCount(count);
      if (count >= 4) {
        clearInterval(interval);
        setBreathingActive(false);
      }
    }, 19000); // ~19s per cycle (4+7+8)
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <span>{t('sprintDayContent.dayLabel', { day: dayNumber })}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Day 1: Stressor listing */}
          {dayNumber === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day1.instructions')}
              </p>
              <div className="flex gap-2">
                <input
                  className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm"
                  placeholder={t('sprintDayContent.day1.placeholder')}
                  value={newStressor}
                  onChange={e => setNewStressor(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newStressor.trim() && stressors.length < 3) {
                      setStressors([...stressors, { text: newStressor.trim(), intensity: 1 }]);
                      setNewStressor('');
                    }
                  }}
                />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!newStressor.trim() || stressors.length >= 3}
                  onClick={() => {
                    if (newStressor.trim() && stressors.length < 3) {
                      setStressors([...stressors, { text: newStressor.trim(), intensity: 1 }]);
                      setNewStressor('');
                    }
                  }}
                >
                  {t('sprintDayContent.day1.add')}
                </Button>
              </div>
              {stressors.map((s, i) => (
                <div key={i} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                  <span className="flex-1 text-sm">{s.text}</span>
                  <div className="flex gap-1">
                    {intensityLabels.map((label, idx) => (
                      <Badge
                        key={label}
                        variant={s.intensity === idx ? 'default' : 'outline'}
                        className={cn('cursor-pointer text-xs', s.intensity === idx && 'bg-primary')}
                        onClick={() => {
                          const updated = [...stressors];
                          updated[i].intensity = idx;
                          setStressors(updated);
                        }}
                      >
                        {label}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Day 2: Breathing */}
          {dayNumber === 2 && (
            <div className="space-y-4 text-center">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day2.instructions')}
              </p>
              <div className="py-8">
                <div className={cn(
                  'w-24 h-24 mx-auto rounded-full flex items-center justify-center text-2xl font-bold transition-all duration-1000',
                  breathingActive ? 'bg-primary/20 text-primary scale-110' : 'bg-muted text-muted-foreground'
                )}>
                  {breathCount}/4
                </div>
              </div>
              {!breathingActive && breathCount < 4 && (
                <Button onClick={startBreathing} variant="outline">
                  {breathCount === 0 ? t('sprintDayContent.day2.startBreathing') : t('sprintDayContent.day2.continue')}
                </Button>
              )}
              {breathCount >= 4 && (
                <p className="text-sm text-success font-medium">{t('sprintDayContent.day2.completedCycles')}</p>
              )}
            </div>
          )}

          {/* Day 3: Catch the thought */}
          {dayNumber === 3 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day3.instructions')}
              </p>
              <Textarea
                placeholder={t('sprintDayContent.day3.placeholder')}
                value={thoughts.automatic}
                onChange={e => setThoughts(prev => ({ ...prev, automatic: e.target.value }))}
                rows={3}
              />
              <p className="text-xs text-muted-foreground">
                {t('sprintDayContent.day3.followUp')}
              </p>
            </div>
          )}

          {/* Day 4: Reframe */}
          {dayNumber === 4 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day4.instructions')}
              </p>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">{t('sprintDayContent.day4.originalThoughtLabel')}</label>
                <Textarea
                  placeholder={t('sprintDayContent.day4.originalThoughtPlaceholder')}
                  value={thoughts.automatic}
                  onChange={e => setThoughts(prev => ({ ...prev, automatic: e.target.value }))}
                  rows={2}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">{t('sprintDayContent.day4.balancedAlternativeLabel')}</label>
                <Textarea
                  placeholder={t('sprintDayContent.day4.balancedAlternativePlaceholder')}
                  value={thoughts.balanced}
                  onChange={e => setThoughts(prev => ({ ...prev, balanced: e.target.value }))}
                  rows={2}
                />
              </div>
            </div>
          )}

          {/* Day 5: Trigger awareness */}
          {dayNumber === 5 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day5.instructions')}
              </p>
              <div className="flex gap-2">
                <input
                  className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm"
                  placeholder={t('sprintDayContent.day5.placeholder')}
                  value={newTrigger}
                  onChange={e => setNewTrigger(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newTrigger.trim()) {
                      setTriggers([...triggers, newTrigger.trim()]);
                      setNewTrigger('');
                    }
                  }}
                />
                <Button variant="outline" size="sm" disabled={!newTrigger.trim()} onClick={() => {
                  if (newTrigger.trim()) {
                    setTriggers([...triggers, newTrigger.trim()]);
                    setNewTrigger('');
                  }
                }}>
                  {t('sprintDayContent.day5.add')}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {triggers.map((trigger, i) => (
                  <Badge key={i} variant="secondary" className="text-sm py-1 px-3">{trigger}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Day 6: Self-talk rewrite */}
          {dayNumber === 6 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day6.instructions')}
              </p>
              <div>
                <label className="text-xs font-medium text-destructive/70 mb-1 block">{t('sprintDayContent.day6.innerCriticLabel')}</label>
                <Textarea
                  placeholder={t('sprintDayContent.day6.innerCriticPlaceholder')}
                  value={selfTalk.critic}
                  onChange={e => setSelfTalk(prev => ({ ...prev, critic: e.target.value }))}
                  rows={2}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-success mb-1 block">{t('sprintDayContent.day6.compassionateRewriteLabel')}</label>
                <Textarea
                  placeholder={t('sprintDayContent.day6.compassionateRewritePlaceholder')}
                  value={selfTalk.compassion}
                  onChange={e => setSelfTalk(prev => ({ ...prev, compassion: e.target.value }))}
                  rows={2}
                />
              </div>
            </div>
          )}

          {/* Day 7: Progress reflection */}
          {dayNumber === 7 && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t('sprintDayContent.day7.instructions')}
              </p>
              <div className="grid grid-cols-1 gap-3">
                {(t('sprintDayContent.day7.questions', { returnObjects: true }) as string[]).map((q, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/50">
                    <p className="text-sm font-medium text-foreground mb-1">{q}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Optional reflection for all days */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">
              {dayNumber === 7 ? t('sprintDayContent.finalReflectionLabel') : t('sprintDayContent.optionalThoughtsLabel')}
            </label>
            <Textarea
              placeholder={t('sprintDayContent.reflectionPlaceholder')}
              value={reflection}
              onChange={e => setReflection(e.target.value)}
              rows={3}
            />
          </div>

          <Button
            onClick={handleComplete}
            disabled={isCompleting}
            className="w-full gap-2"
            size="lg"
          >
            <Check className="h-4 w-4" />
            {isCompleting ? t('sprintDayContent.saving') : dayNumber === 7 ? t('sprintDayContent.completeSprint') : t('sprintDayContent.completeDay')}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}
