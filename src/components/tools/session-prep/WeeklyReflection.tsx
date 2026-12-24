import { useSay } from '@/i18n/plain';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect, useCallback } from 'react';
import { BookOpen, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';

export function WeeklyReflection() {
  const { t } = useTranslation('tools');
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [wentWell, setWentWell] = useState('');
  const [challenged, setChallenged] = useState('');
  const [doOver, setDoOver] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);

  const loadLatest = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('user_tool_entries')
      .select('entry_data, created_at')
      .eq('user_id', user.id)
      .eq('tool_type', 'weekly_reflection')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (data) {
      const d = data.entry_data as any;
      setWentWell(d.went_well ?? '');
      setChallenged(d.challenged ?? '');
      setDoOver(d.do_over ?? '');
      setLastSaved(data.created_at);
    }
  }, [user]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside loadLatest run after its awaited Supabase call resolves, not synchronously in this effect
    loadLatest();
  }, [loadLatest]);

  const composedText = [
    wentWell.trim() && say('Went well: {{text}}', { text: wentWell.trim() }),
    challenged.trim() && say('Was challenged by: {{text}}', { text: challenged.trim() }),
    doOver.trim() && say('Would do differently: {{text}}', { text: doOver.trim() }),
  ].filter(Boolean).join(' ');

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'weekly_reflection',
        entryData: {
          went_well: wentWell,
          challenged,
          do_over: doOver,
        },
        completedAt: new Date().toISOString(),
      });
      if (error) { notifySaveFailed(); return; }
      if (composedText) {
        import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: composedText, source_type: 'reflection' }));
      }
      notifySaved(t('weeklyReflection.toastSavedTitle'));
      loadLatest();
    } finally {
      setSaving(false);
    }
  };

  const hasContent = wentWell || challenged || doOver;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-base font-bold text-primary">{t('weeklyReflection.title')}</h3>
        <p className="text-xs text-muted-foreground mt-0.5">
          {t('weeklyReflection.subheading')}
        </p>
        {lastSaved && (
          <p className="text-[11px] text-muted-foreground mt-1">
            {t('weeklyReflection.lastReflection', { time: formatDistanceToNow(new Date(lastSaved), { addSuffix: true }) })}
          </p>
        )}
      </div>

      <ToolHowToCard howTo={{
        summary: t('weeklyReflection.howToSummary'),
        steps: t('weeklyReflection.howToSteps', { returnObjects: true }) as string[],
      }} />

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            {t('weeklyReflection.wentWellLabel')}
          </Label>
          <Textarea
            placeholder={t('weeklyReflection.winsPlaceholder')}
            value={wentWell}
            onChange={(e) => setWentWell(e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            {t('weeklyReflection.challengedLabel')}
          </Label>
          <Textarea
            placeholder={t('weeklyReflection.challengesPlaceholder')}
            value={challenged}
            onChange={(e) => setChallenged(e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            {t('weeklyReflection.doOverLabel')}
          </Label>
          <Textarea
            placeholder={t('weeklyReflection.learningPlaceholder')}
            value={doOver}
            onChange={(e) => setDoOver(e.target.value)}
            rows={2}
            className="resize-none"
          />
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving || !hasContent} className="w-full">
        <Save className="h-4 w-4 mr-2" />
        {saving ? t('weeklyReflection.savingBtn') : t('weeklyReflection.saveReflectionBtn')}
      </Button>

      {hasContent && (
        <div className="flex justify-center">
          <SaveAsMomentButton text={composedText} />
        </div>
      )}

      {!hasContent && !lastSaved && (
        <div className="text-center py-6 text-muted-foreground">
          <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-30" />
          <p className="text-sm">{t('weeklyReflection.noReflectionsYet')}</p>
          <p className="text-xs mt-0.5">{t('weeklyReflection.habitHint')}</p>
        </div>
      )}
    </div>
  );
}
