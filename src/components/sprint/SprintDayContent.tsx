import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useSay, withParts } from '@/i18n/plain';

interface SprintDayContentProps {
  dayNumber: number;
  onComplete: (reflection?: string) => void;
  isCompleting: boolean;
  /** Today's question about the person's own situation; labels the writing box. */
  question?: string | null;
}

export function SprintDayContent({ dayNumber, onComplete, isCompleting, question }: SprintDayContentProps) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const intensityLabels = [
    t('sprintDayContent.intensityLow'),
    t('sprintDayContent.intensityMedium'),
    t('sprintDayContent.intensityHigh'),
  ];
  const [reflection, setReflection] = useState('');
  const [stressors, setStressors] = useState<{ text: string; intensity: number }[]>([]);
  const [newStressor, setNewStressor] = useState('');
  const [hardMoment, setHardMoment] = useState({ when: '', plan: '' });
  const [thoughts, setThoughts] = useState({ automatic: '', balanced: '' });
  const [triggers, setTriggers] = useState<string[]>([]);
  const [newTrigger, setNewTrigger] = useState('');
  const [selfTalk, setSelfTalk] = useState({ critic: '', compassion: '' });

  const handleComplete = () => {
    let reflectionText = reflection;
    const allStressors = [...stressors, ...(newStressor.trim() ? [{ text: newStressor.trim(), intensity: 1 }] : [])];
    if (dayNumber === 1 && allStressors.length > 0) {
      reflectionText = allStressors.map(s => `${s.text} (${intensityLabels[s.intensity]})`).join('; ') + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 2 && (hardMoment.when.trim() || hardMoment.plan.trim())) {
      reflectionText = `Hardest moment: ${hardMoment.when.trim()} | My plan: ${hardMoment.plan.trim()}` + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 3 && thoughts.automatic) {
      reflectionText = t('sprintDayContent.thoughtPrefix', { thought: thoughts.automatic }) + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 4) {
      reflectionText = t('sprintDayContent.reframedPrefix', { original: thoughts.automatic, reframed: thoughts.balanced }) + (reflection ? ` | ${reflection}` : '');
    }
    const allTriggers = [...triggers, ...(newTrigger.trim() ? [newTrigger.trim()] : [])];
    if (dayNumber === 5 && allTriggers.length > 0) {
      reflectionText = t('sprintDayContent.triggersPrefix', { triggers: allTriggers.join(', ') }) + (reflection ? ` | ${reflection}` : '');
    }
    if (dayNumber === 6) {
      reflectionText = t('sprintDayContent.criticCompassionPrefix', { critic: selfTalk.critic, compassion: selfTalk.compassion }) + (reflection ? ` | ${reflection}` : '');
    }
    onComplete(reflectionText);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Card>
        <CardContent className="space-y-7 p-5 pt-6 sm:p-7">
          {/* Day 1: Stressor listing */}
          {dayNumber === 1 && (
            <div className="space-y-4">
              <p className="text-[15px] leading-relaxed text-foreground/85">
                {t('sprintDayContent.day1.instructions')}
              </p>
              <div className="flex gap-2">
                <input
                  className="h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-base sm:text-sm"
                  placeholder={t('sprintDayContent.day1.placeholder')}
                  aria-label={t('sprintDayContent.day1.placeholder')}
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
                  className="h-11"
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
                <div key={i} className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-muted/50">
                  <span className="flex-1 text-sm">{s.text}</span>
                  <div className="flex gap-1">
                    {intensityLabels.map((label, idx) => (
                      <Button
                        key={label}
                        variant={s.intensity === idx ? 'default' : 'outline'} size="sm"
                        aria-pressed={s.intensity === idx}
                        aria-label={`${s.text}: ${label}`}
                        className="min-h-11 text-xs"
                        onClick={() => {
                          const updated = [...stressors];
                          updated[i].intensity = idx;
                          setStressors(updated);
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Day 2: a written plan for the hardest moment. Breathing is only an optional extra. */}
          {dayNumber === 2 && (
            <div className="space-y-5">
              <div>
                <label htmlFor="hard-moment-when" className="mb-2 block text-[13px] font-medium text-muted-foreground">{say('The moment that is hardest')}</label>
                <Textarea
                  id="hard-moment-when"
                  placeholder={say('When and where it usually happens')}
                  value={hardMoment.when}
                  onChange={e => setHardMoment(prev => ({ ...prev, when: e.target.value }))}
                  rows={2}
                />
              </div>
              <div>
                <label htmlFor="hard-moment-plan" className="mb-2 block text-[13px] font-medium text-muted-foreground">{say('What I will do when it comes')}</label>
                <Textarea
                  id="hard-moment-plan"
                  placeholder={say('The first thing I will do, who I will contact, what I will not do')}
                  value={hardMoment.plan}
                  onChange={e => setHardMoment(prev => ({ ...prev, plan: e.target.value }))}
                  rows={3}
                />
              </div>
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                {withParts(say('If your body is tense right now and you want to settle it first, you can <link>open a two-minute breathing exercise</link>. It is optional.'), { link: (words) => <Link to="/emergency-calm?start=breathing" className="font-semibold text-forest underline underline-offset-2">{words}</Link> })}
              </p>
            </div>
          )}

          {/* Day 3: Catch the thought */}
          {dayNumber === 3 && (
            <div className="space-y-4">
              <p className="text-[15px] leading-relaxed text-foreground/85">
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
              <p className="text-[15px] leading-relaxed text-foreground/85">
                {t('sprintDayContent.day4.instructions')}
              </p>
              <div>
                <label className="mb-2 block text-[13px] font-medium text-muted-foreground">{t('sprintDayContent.day4.originalThoughtLabel')}</label>
                <Textarea
                  placeholder={t('sprintDayContent.day4.originalThoughtPlaceholder')}
                  value={thoughts.automatic}
                  onChange={e => setThoughts(prev => ({ ...prev, automatic: e.target.value }))}
                  rows={2}
                />
              </div>
              <div>
                <label className="mb-2 block text-[13px] font-medium text-muted-foreground">{t('sprintDayContent.day4.balancedAlternativeLabel')}</label>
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
              <p className="text-[15px] leading-relaxed text-foreground/85">
                {t('sprintDayContent.day5.instructions')}
              </p>
              <div className="flex gap-2">
                <input
                  className="h-11 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-base sm:text-sm"
                  placeholder={t('sprintDayContent.day5.placeholder')}
                  aria-label={t('sprintDayContent.day5.placeholder')}
                  value={newTrigger}
                  onChange={e => setNewTrigger(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && newTrigger.trim()) {
                      setTriggers([...triggers, newTrigger.trim()]);
                      setNewTrigger('');
                    }
                  }}
                />
                <Button variant="outline" className="h-11" disabled={!newTrigger.trim()} onClick={() => {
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
              <p className="text-[15px] leading-relaxed text-foreground/85">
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
              <p className="text-[15px] leading-relaxed text-foreground/85">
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
            <label className="mb-2 block text-[13px] font-medium text-muted-foreground">
              {dayNumber === 7 ? t('sprintDayContent.finalReflectionLabel') : question || t('sprintDayContent.optionalThoughtsLabel')}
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
            className="h-12 w-full gap-2"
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
