import { useSay } from '@/i18n/plain';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Zap } from 'lucide-react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

interface TriggerEntry {
  id: string;
  situation: string;
  emotion: string;
  intensity: number;
  response: string;
  created_at: string;
}

export function TriggerTracker() {
  const { t } = useTranslation('tools');
  const say = useSay();
  const EMOTION_OPTIONS = t('triggerTracker.emotionOptions', { returnObjects: true }) as string[];
  const { user } = useAuth();
  const [entries, setEntries] = useState<TriggerEntry[]>([]);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  const [situation, setSituation] = useState('');
  const [emotion, setEmotion] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [response, setResponse] = useState('');

  const fetchEntries = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('user_tool_entries')
      .select('id, entry_data, created_at')
      .eq('user_id', user.id)
      .eq('tool_type', 'trigger_tracker')
      .order('created_at', { ascending: false })
      .limit(5);

    if (data) {
      setEntries(
        data.map((d) => ({
          id: d.id,
          ...(d.entry_data as object),
          created_at: d.created_at ?? '',
        })) as TriggerEntry[]
      );
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    fetchEntries();
  }, [fetchEntries]);

  const handleSave = async () => {
    if (!user || !situation.trim() || !emotion.trim()) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'trigger_tracker',
        entryData: { situation, emotion, intensity, response },
        completedAt: new Date().toISOString(),
      });
      if (error) { notifySaveFailed(); return; }
      const text = `${situation} (felt ${emotion}, intensity ${intensity}/10)${response.trim() ? ` — ${response.trim()}` : ''}`;
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text, source_type: 'tool_entry' }));
      notifySaved();
      setSituation('');
      setEmotion('');
      setIntensity(5);
      setResponse('');
      setAdding(false);
      fetchEntries();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('user_tool_entries').delete().eq('id', id);
    if (error) { notifyChangeFailed(); return; }
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const intensityColor = intensity <= 3 ? 'text-green-600' : intensity <= 6 ? 'text-yellow-600' : 'text-red-500';

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-bold text-primary">{t('triggerTracker.title')}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t('triggerTracker.subtitle')}
        </p>
      </div>

      <ToolHowToCard howTo={{
        summary: t('triggerTracker.howToSummary'),
        steps: t('triggerTracker.howToSteps', { returnObjects: true }) as string[],
      }} />

      {!adding ? (
        <Button
          onClick={() => setAdding(true)}
          className="w-full"
          variant="outline"
        >
          <Plus className="h-4 w-4 mr-2" />
          {t('triggerTracker.logTriggerBtn')}
        </Button>
      ) : (
        <div className="bg-muted/40 border border-border rounded-xl p-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">{t('triggerTracker.situationLabel')}</Label>
            <Input
              placeholder={t('triggerTracker.situationPlaceholder')}
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">{t('triggerTracker.feelingLabel')}</Label>
            <div className="flex flex-wrap gap-2">
              {EMOTION_OPTIONS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmotion(e)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    emotion === e
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-border hover:border-primary/50'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
            <Input
              placeholder={t('triggerTracker.emotionPlaceholder')}
              value={emotion}
              onChange={(e) => setEmotion(e.target.value)}
              className="mt-1"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-foreground">
              {t('triggerTracker.intensity')}: <span className={`font-bold ${intensityColor}`}>{intensity}/10</span>
            </Label>
            {/* Rendered via the raw Radix primitives (not the shared <Slider>) so
                aria-label can reach the thumb itself — the shared wrapper in
                @/components/ui/slider.tsx doesn't forward props to its Thumb,
                so an accessible name set on the wrapper never lands there. */}
            <SliderPrimitive.Root
              value={[intensity]}
              onValueChange={([v]) => setIntensity(v)}
              min={1}
              max={10}
              step={1}
              className="relative flex w-full touch-none select-none items-center"
            >
              <SliderPrimitive.Track className="relative h-2 w-full grow overflow-hidden rounded-full bg-secondary">
                <SliderPrimitive.Range className="absolute h-full bg-primary" />
              </SliderPrimitive.Track>
              <SliderPrimitive.Thumb
                aria-label={t('triggerTracker.intensity')}
                className="block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
              />
            </SliderPrimitive.Root>
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>{t('triggerTracker.intensityLow')}</span>
              <span>{t('triggerTracker.intensityModerate')}</span>
              <span>{t('triggerTracker.intensityVeryHigh')}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground">{t('triggerTracker.responseLabel')}</Label>
            <Textarea
              placeholder={t('triggerTracker.responsePlaceholder')}
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              rows={2}
              className="resize-none"
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={saving || !situation.trim() || !emotion.trim()}
              className="flex-1"
            >
              {saving ? t('triggerTracker.savingBtn') : t('triggerTracker.saveEntryBtn')}
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              {t('common.back', 'Back')}
            </Button>
          </div>
        </div>
      )}

      {entries.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{t('triggerTracker.recentTriggersHeading')}</p>
          {entries.map((entry) => (
            <Card key={entry.id}>
            <CardContent className="px-4 py-3 flex items-start gap-3">
              <div className="mt-0.5">
                <Zap className={`h-4 w-4 ${entry.intensity >= 7 ? 'text-red-500' : entry.intensity >= 4 ? 'text-yellow-500' : 'text-green-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground leading-tight">{entry.situation}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {t('triggerTracker.entryIntensity', { emotion: entry.emotion, intensity: entry.intensity })}
                </p>
                {entry.response && (
                  <p className="text-xs text-muted-foreground mt-1 italic line-clamp-2">{entry.response}</p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <SaveAsMomentButton
                  text={`${say('{{situation}} (felt {{emotion}}, intensity {{intensity}}/10)', { situation: entry.situation, emotion: entry.emotion, intensity: entry.intensity })}${entry.response?.trim() ? ` — ${entry.response.trim()}` : ''}`}
                  iconOnly
                  className="text-muted-foreground hover:text-primary transition-colors"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(entry.id)}
                  className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  aria-label={t('triggerTracker.deleteEntryAriaLabel', 'Delete entry')}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardContent>
            </Card>
          ))}
        </div>
      )}

      {entries.length === 0 && !adding && (
        <div className="text-center py-8 text-muted-foreground">
          <Zap className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{t('triggerTracker.emptyTitle')}</p>
          <p className="text-xs mt-0.5">{t('triggerTracker.emptySubtitle')}</p>
        </div>
      )}
    </div>
  );
}
