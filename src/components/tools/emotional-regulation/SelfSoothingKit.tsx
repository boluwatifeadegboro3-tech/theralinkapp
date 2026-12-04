import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heart, Save, Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

const SENSES = ['sight', 'sound', 'touch', 'taste', 'smell'] as const;
const SENSE_EMOJIS: Record<string, string> = { sight: '👁️', sound: '🎵', touch: '🤚', taste: '👅', smell: '👃' };

type Kit = Record<string, string[]>;

export function SelfSoothingKit() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const [kit, setKit] = useState<Kit>({});
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const getDefaults = (sense: string) => [
    t(`tools.selfSoothing.${sense}Default1`),
    t(`tools.selfSoothing.${sense}Default2`),
    t(`tools.selfSoothing.${sense}Default3`),
  ];

  async function loadKit() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase.from('user_tool_entries').select('entry_data').eq('user_id', user.id).eq('tool_type', 'self_soothing_kit').order('created_at', { ascending: false }).limit(1);
    if (data?.[0]?.entry_data) setKit(data[0].entry_data as Kit);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    if (user) loadKit();
  }, [user]);

  async function saveKit() {
    if (!user) return;
    await saveToolEntry({ userId: user.id, toolType: 'self_soothing_kit', entryData: kit, completedAt: new Date().toISOString() });
    const parts = SENSES.map((s) => (kit[s]?.length ? `${t(`tools.selfSoothing.${s}`)}: ${kit[s].join(', ')}` : null)).filter(Boolean);
    if (parts.length) {
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: `Self-soothing kit — ${parts.join('; ')}`, source_type: 'tool_entry' }));
    }
    notifySaved(t('tools.selfSoothing.kitSaved'));
  }

  function addItem(sense: string) {
    const val = inputs[sense]?.trim();
    if (!val) return;
    setKit(prev => ({ ...prev, [sense]: [...(prev[sense] || []), val] }));
    setInputs(prev => ({ ...prev, [sense]: '' }));
  }

  function removeItem(sense: string, index: number) {
    setKit(prev => ({ ...prev, [sense]: (prev[sense] || []).filter((_, i) => i !== index) }));
  }

  function addDefault(sense: string, item: string) {
    if ((kit[sense] || []).includes(item)) return;
    setKit(prev => ({ ...prev, [sense]: [...(prev[sense] || []), item] }));
  }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Heart className="h-4 w-4 text-primary" />
            {t('tools.selfSoothing.title')}
          </CardTitle>
          <p className="text-sm text-muted-foreground">{t('tools.selfSoothing.description')}</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <ToolHowToCard foldSummary howTo={{
            summary: t('tools.selfSoothing.description'),
            steps: t('tools.selfSoothing.howToSteps', { returnObjects: true }) as string[],
          }} />
          {SENSES.map((key) => {
            const label = t(`tools.selfSoothing.${key}`);
            const defaults = getDefaults(key);
            return (
              <div key={key} className="space-y-2">
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <span>{SENSE_EMOJIS[key]}</span> {label}
                </p>
                <div className="space-y-1">
                  {(kit[key] || []).map((item, i) => (
                    <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-1.5">
                      <span className="text-sm text-foreground flex-1">{item}</span>
                      <button
                        onClick={() => removeItem(key, i)}
                        className="text-muted-foreground hover:text-destructive"
                        aria-label={t('tools.selfSoothing.removeItemAriaLabel', 'Remove {{item}}', { item })}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                {(kit[key] || []).length < 5 && (
                  <div className="flex flex-wrap gap-1">
                    {defaults.filter(d => !(kit[key] || []).includes(d)).map(d => (
                      <button key={d} onClick={() => addDefault(key, d)} className="text-xs bg-primary/5 text-primary border border-primary/20 rounded-full px-2.5 py-1 hover:bg-primary/10 transition-colors">
                        + {d}
                      </button>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    placeholder={t('tools.selfSoothing.addPlaceholder', { sense: label.toLowerCase() })}
                    value={inputs[key] || ''}
                    onChange={e => setInputs(prev => ({ ...prev, [key]: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && addItem(key)}
                    className="text-sm h-8"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => addItem(key)}
                    className="h-8 px-2"
                    aria-label={t('tools.selfSoothing.addItemAriaLabel', 'Add {{sense}} item', { sense: label.toLowerCase() })}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            );
          })}
          <Button onClick={saveKit} className="w-full">
            <Save className="h-4 w-4 mr-2" />
            {t('tools.selfSoothing.saveKit')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
