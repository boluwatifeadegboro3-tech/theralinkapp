import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ShieldCheck, Save, Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

interface RelapsePlan {
  triggers: string[];
  earlyWarningSignals: string[];
  copingStrategies: string[];
  supportContacts: string[];
  commitments: string;
}

const EMPTY_PLAN: RelapsePlan = {
  triggers: [],
  earlyWarningSignals: [],
  copingStrategies: [],
  supportContacts: [],
  commitments: '',
};

const LIST_SECTIONS = [
  { key: 'triggers' as const, title: 'My triggers', subtitle: 'Situations, people, or feelings that could lead to a setback', placeholder: 'e.g., Stress at work, being alone on weekends...' },
  { key: 'earlyWarningSignals' as const, title: 'Early warning signs', subtitle: 'How would you know you\'re starting to slip?', placeholder: 'e.g., Skipping meals, isolating from friends...' },
  { key: 'copingStrategies' as const, title: 'My coping strategies', subtitle: 'What has helped you before? What will you do instead?', placeholder: 'e.g., Call a friend, go for a walk, use breathing exercises...' },
  { key: 'supportContacts' as const, title: 'My support network', subtitle: 'People who can help when things get tough', placeholder: 'e.g., My therapist, my best friend Sarah...' },
];

export function RelapsePreventionPlan() {
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const { toast } = useToast();
  const [plan, setPlan] = useState<RelapsePlan>(EMPTY_PLAN);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  async function loadPlan() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_tool_entries')
      .select('entry_data')
      .eq('user_id', user.id)
      .eq('tool_type', 'relapse_prevention')
      .order('created_at', { ascending: false })
      .limit(1);

    if (data?.[0]?.entry_data) {
      setPlan({ ...EMPTY_PLAN, ...(data[0].entry_data as any) });
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadPlan();
  }, [user]);

  async function savePlan() {
    if (!user) return;
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: 'relapse_prevention',
      entryData: plan,
    });
    if (error) { notifySaveFailed(); return; }
    notifySaved(t('relapsePreventionPlan.toastSavedTitle', 'Plan saved'));
  }

  function addItem(key: keyof RelapsePlan) {
    const val = inputs[key]?.trim();
    if (!val) return;
    setPlan(prev => ({ ...prev, [key]: [...(prev[key] as string[]), val] }));
    setInputs(prev => ({ ...prev, [key]: '' }));
  }

  function removeItem(key: keyof RelapsePlan, index: number) {
    setPlan(prev => ({ ...prev, [key]: (prev[key] as string[]).filter((_, i) => i !== index) }));
  }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            {t('relapsePreventionPlan.title', 'Relapse Prevention Plan')}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('relapsePreventionPlan.description', 'Identify your risks and build a plan to stay on track. Review this regularly with your therapist.')}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <ToolHowToCard howTo={{
            summary: t('relapsePreventionPlan.howToSummary', 'Identify your risks before they turn into a setback, and have a plan ready for the moment you need it.'),
            steps: t('relapsePreventionPlan.howToSteps', { returnObjects: true, defaultValue: [
              'List your triggers and early warning signs honestly, even the small ones.',
              'Write coping strategies you can actually use in the moment, not just in theory.',
              'Add people you can reach out to, and commit to doing it before things get worse.',
              'Review this plan regularly with your therapist and update it as you learn more about yourself.',
            ] }) as string[],
          }} />
          {LIST_SECTIONS.map(({ key, title, subtitle, placeholder }) => (
            <div key={key} className="space-y-2">
              <div>
                <p className="text-sm font-semibold text-foreground">{t(`relapsePreventionPlan.sections.${key}.title`, title)}</p>
                <p className="text-xs text-muted-foreground">{t(`relapsePreventionPlan.sections.${key}.subtitle`, subtitle)}</p>
              </div>
              <div className="space-y-1">
                {(plan[key] as string[]).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-1.5">
                    <span className="text-sm text-foreground flex-1">{item}</span>
                    <button
                      onClick={() => removeItem(key, i)}
                      aria-label={t('relapsePreventionPlan.removeItem', 'Remove "{{item}}"', { item })}
                      className="text-muted-foreground hover:text-destructive"
                    ><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder={t(`relapsePreventionPlan.sections.${key}.placeholder`, placeholder)}
                  value={inputs[key] || ''}
                  onChange={e => setInputs(prev => ({ ...prev, [key]: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && addItem(key)}
                  className="text-sm"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={t('relapsePreventionPlan.addItem', 'Add to {{title}}', { title: t(`relapsePreventionPlan.sections.${key}.title`, title) })}
                  onClick={() => addItem(key)}
                ><Plus className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}

          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{t('relapsePreventionPlan.commitmentsLabel', 'My commitments')}</p>
            <p className="text-xs text-muted-foreground">{t('relapsePreventionPlan.commitmentsSubtitle', 'What are you committing to? Write it in your own words.')}</p>
            <Textarea
              placeholder={t('relapsePreventionPlan.commitmentsPlaceholder', 'e.g., I commit to reaching out before things get worse...')}
              value={plan.commitments}
              onChange={e => setPlan(prev => ({ ...prev, commitments: e.target.value }))}
              className="text-sm min-h-[80px]"
            />
          </div>

          <Button onClick={savePlan} className="w-full">
            <Save className="h-4 w-4 mr-2" />
            {t('relapsePreventionPlan.saveButton', 'Save prevention plan')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
