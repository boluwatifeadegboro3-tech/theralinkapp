import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState } from 'react';
import { Moon, Check, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

const WIND_DOWN_ITEM_IDS = ['wakeTime', 'screensAway', 'dimLights', 'worriesWritten', 'onlyWhenSleepy'] as const;
type ItemId = (typeof WIND_DOWN_ITEM_IDS)[number];

interface NightEntry {
  id: string;
  items: Record<ItemId, boolean>;
  created_at: string;
}

export function SleepWindDown() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [checked, setChecked] = useState<Record<ItemId, boolean>>({
    wakeTime: false,
    screensAway: false,
    dimLights: false,
    worriesWritten: false,
    onlyWhenSleepy: false,
  });

  const { data: lastNight } = useQuery({
    queryKey: ['sleep-wind-down-last', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('id, entry_data, created_at')
        .eq('user_id', user.id)
        .eq('tool_type', 'sleep_wind_down')
        .order('created_at', { ascending: false })
        .limit(1);
      if (error) throw error;
      const row = data?.[0];
      if (!row) return null;
      const entryData = row.entry_data as { items?: Record<ItemId, boolean> } | null;
      return { id: row.id, items: entryData?.items ?? ({} as Record<ItemId, boolean>), created_at: row.created_at } as NightEntry;
    },
    enabled: !!user,
  });

  const saveTonight = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('user_tool_entries')
        .insert({
          user_id: user.id,
          tool_type: 'sleep_wind_down',
          entry_data: { items: checked, completed_at: new Date().toISOString() },
        });
      if (error) throw error;
      const done = WIND_DOWN_ITEM_IDS.filter((id) => checked[id]);
      if (done.length) {
        import('@/lib/memory').then(({ rememberFromText }) =>
          rememberFromText({ text: `Sleep wind-down: ${done.map((id) => t(`sleepWindDown.items.${id}.label`)).join(', ')}`, source_type: 'tool_entry' })
        );
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sleep-wind-down-last'] });
      notifySaved(t('sleepWindDown.toastSavedTitle'));
      setChecked({ wakeTime: false, screensAway: false, dimLights: false, worriesWritten: false, onlyWhenSleepy: false });
    },
    onError: () => notifySaveFailed(),
  });

  const doneCount = WIND_DOWN_ITEM_IDS.filter((id) => checked[id]).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-primary" />
          {t('sleepWindDown.title')}
        </CardTitle>
        <CardDescription>{t('sleepWindDown.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard foldSummary howTo={{
          summary: t('sleepWindDown.howToSummary'),
          steps: t('sleepWindDown.howToSteps', { returnObjects: true }) as string[],
        }} />

        {lastNight && (
          <div className="p-3 bg-muted/40 rounded-lg text-sm">
            <p className="text-xs text-muted-foreground mb-1">{t('sleepWindDown.lastNightLabel')}</p>
            <p className="text-foreground">
              {WIND_DOWN_ITEM_IDS.filter((id) => lastNight.items[id]).length}/{WIND_DOWN_ITEM_IDS.length} {t('sleepWindDown.stepsFollowed')}
            </p>
          </div>
        )}

        <div className="space-y-2">
          {WIND_DOWN_ITEM_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setChecked((prev) => ({ ...prev, [id]: !prev[id] }))}
              className={`w-full flex items-start gap-3 p-3 rounded-lg border text-left transition-colors ${
                checked[id] ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
              }`}
            >
              <span
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  checked[id] ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/40'
                }`}
              >
                {checked[id] && <Check className="h-3 w-3" />}
              </span>
              <span>
                <span className="block text-sm font-medium text-foreground">{t(`sleepWindDown.items.${id}.label`)}</span>
                <span className="block text-xs text-muted-foreground mt-0.5">{t(`sleepWindDown.items.${id}.detail`)}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="p-3 rounded-lg border border-dashed border-border bg-muted/20 flex items-start gap-2">
          <Lightbulb className="h-4 w-4 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-5">{t('sleepWindDown.stillAwakeTip')}</p>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant="secondary">{t('sleepWindDown.doneRatio', { done: doneCount, total: WIND_DOWN_ITEM_IDS.length })}</Badge>
          <Button onClick={() => saveTonight.mutate()} disabled={saveTonight.isPending}>
            {t('sleepWindDown.saveBtn')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
