import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Eye, Save, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { useSay } from '@/i18n/plain';

const SENSE_KEYS = ['see', 'hear', 'feel', 'smell'] as const;

interface SafePlace {
  name: string;
  senses: Record<string, string>;
}

export function SafePlaceVisualization() {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [place, setPlace] = useState<SafePlace>({ name: '', senses: {} });
  const [savedPlace, setSavedPlace] = useState<SafePlace | null>(null);
  const [loading, setLoading] = useState(true);

  const prompts = SENSE_KEYS.map(key => ({
    sense: key,
    label: t(`tools.safePlace.${key}`),
    question: t(`tools.safePlace.${key}Q`),
    placeholder: t(`tools.safePlace.${key}Placeholder`),
  }));

  async function loadPlace() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase.from('user_tool_entries').select('entry_data').eq('user_id', user.id).eq('tool_type', 'safe_place').order('created_at', { ascending: false }).limit(1);
    if (data?.[0]?.entry_data) { const stored = data[0].entry_data as any; setSavedPlace(stored); setPlace(stored); }
    setLoading(false);
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
  useEffect(() => { if (user) loadPlace(); }, [user]);

  async function savePlace() {
    if (!user) return;
    const { error } = await saveToolEntry({ userId: user.id, toolType: 'safe_place', entryData: place, completedAt: new Date().toISOString() });
    if (error) { notifySaveFailed(); return; }
    setSavedPlace(place);
    const parts = SENSE_KEYS.map((k) => (place.senses[k]?.trim() ? `${t(`tools.safePlace.${k}`)}: ${place.senses[k].trim()}` : null)).filter(Boolean);
    if (parts.length) {
      const label = place.name.trim() ? `"${place.name.trim()}"` : say('their safe place');
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: `Imagined safe place, ${label} — ${parts.join('; ')}`, source_type: 'tool_entry' })
      );
    }
    notifySaved(t('tools.safePlace.placeSaved'));
  }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  if (savedPlace && step === 0) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              {t('tools.safePlace.yourSafePlace')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {savedPlace.name && <p className="text-sm font-semibold text-foreground text-center italic">"{savedPlace.name}"</p>}
            <div className="space-y-3">
              {prompts.map(p => (
                <div key={p.sense} className="bg-muted/50 rounded-lg p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-0.5">{p.label}</p>
                  <p className="text-sm text-foreground">{savedPlace.senses[p.sense] || '.'}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center italic">{t('tools.safePlace.closeEyes')}</p>
            <Button variant="outline" size="sm" className="w-full" onClick={() => { setStep(1); setPlace({ name: '', senses: {} }); }}>
              {t('tools.safePlace.createNew')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentPrompt = prompts[step - 1];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Eye className="h-4 w-4 text-primary" />
            {t('tools.safePlace.title')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <AnimatePresence mode="wait">
          {step === 0 && (
            <SoftTransition key="intro" className="space-y-4 py-4 text-center">
              <ToolHowToCard howTo={{
                summary: t('tools.safePlace.introText'),
                steps: t('tools.safePlace.howToSteps', { returnObjects: true }) as string[],
              }} />
              <Button onClick={() => setStep(1)}>
                {t('tools.safePlace.begin')} <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </SoftTransition>
          )}

          {step >= 1 && step <= 4 && currentPrompt && (
            <SoftTransition key={step} className="space-y-4">
              <div className="text-center">
                <p className="text-sm font-semibold mt-2">{currentPrompt.question}</p>
                <p className="text-xs text-muted-foreground">{t('tools.safePlace.stepOf', { step })}</p>
              </div>
              <Textarea
                placeholder={currentPrompt.placeholder}
                value={place.senses[currentPrompt.sense] || ''}
                onChange={e => setPlace(prev => ({ ...prev, senses: { ...prev.senses, [currentPrompt.sense]: e.target.value } }))}
                className="text-sm min-h-[80px]"
              />
              <div className="flex gap-2">
                {step > 1 && <Button variant="outline" onClick={() => setStep(s => s - 1)}>{t('actions.back', { ns: 'common' })}</Button>}
                <Button className="flex-1" onClick={() => setStep(s => s + 1)}>
                  {step < 4 ? t('actions.next', { ns: 'common' }) : t('tools.safePlace.review')}
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </SoftTransition>
          )}

          {step === 5 && (
            <SoftTransition key="review" className="space-y-4">
              <p className="text-sm text-center font-medium">{t('tools.safePlace.yourPlace')}</p>
              <div className="space-y-2">
                {prompts.map(p => (
                  <div key={p.sense} className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs font-medium text-muted-foreground">{p.label}</p>
                    <p className="text-sm text-foreground">{place.senses[p.sense] || '.'}</p>
                  </div>
                ))}
              </div>
              <Button onClick={savePlace} className="w-full">
                <Save className="h-4 w-4 mr-2" />
                {t('tools.safePlace.savePlace')}
              </Button>
            </SoftTransition>
          )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </div>
  );
}
