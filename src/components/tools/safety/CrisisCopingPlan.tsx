import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Shield, Save, Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

interface CrisisPlan {
  warningSignals: string[];
  internalCopingStrategies: string[];
  distractionPeople: string[];
  distractionPlaces: string[];
  supportContacts: { name: string; phone: string }[];
  professionals: { name: string; phone: string }[];
  environmentSafety: string;
  reasonsForLiving: string;
}

const EMPTY_PLAN: CrisisPlan = {
  warningSignals: [],
  internalCopingStrategies: [],
  distractionPeople: [],
  distractionPlaces: [],
  supportContacts: [],
  professionals: [],
  environmentSafety: '',
  reasonsForLiving: '',
};

const SECTION_KEYS = ['warningSignals', 'internalCoping', 'distractionPeople', 'distractionPlaces'] as const;
const SECTION_FIELD_KEYS = ['warningSignals', 'internalCopingStrategies', 'distractionPeople', 'distractionPlaces'] as const;

export function CrisisCopingPlan() {
  const { t } = useTranslation('tools');
  const SECTIONS = SECTION_KEYS.map((sectionKey, i) => ({
    key: SECTION_FIELD_KEYS[i],
    title: t(`crisisCopingPlan.sections.${sectionKey}.title`),
    subtitle: t(`crisisCopingPlan.sections.${sectionKey}.subtitle`),
    placeholder: t(`crisisCopingPlan.sections.${sectionKey}.placeholder`),
  }));
  const { user } = useAuth();
  const { toast } = useToast();
  const [plan, setPlan] = useState<CrisisPlan>(EMPTY_PLAN);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [proName, setProName] = useState('');
  const [proPhone, setProPhone] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadPlan() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('user_tool_entries')
      .select('entry_data')
      .eq('user_id', user.id)
      .eq('tool_type', 'crisis_coping_plan')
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
    await saveToolEntry({
      userId: user.id,
      toolType: 'crisis_coping_plan',
      entryData: plan,
    });
    notifySaved(t('crisisCopingPlan.toastSavedTitle'));
  }

  function addItem(key: keyof CrisisPlan) {
    const val = inputs[key]?.trim();
    if (!val) return;
    setPlan(prev => ({ ...prev, [key]: [...(prev[key] as string[]), val] }));
    setInputs(prev => ({ ...prev, [key]: '' }));
  }

  function removeItem(key: keyof CrisisPlan, index: number) {
    setPlan(prev => ({ ...prev, [key]: (prev[key] as string[]).filter((_, i) => i !== index) }));
  }

  function addContact(type: 'supportContacts' | 'professionals') {
    const name = type === 'supportContacts' ? contactName : proName;
    const phone = type === 'supportContacts' ? contactPhone : proPhone;
    if (!name.trim()) return;
    setPlan(prev => ({ ...prev, [type]: [...prev[type], { name: name.trim(), phone: phone.trim() }] }));
    if (type === 'supportContacts') { setContactName(''); setContactPhone(''); }
    else { setProName(''); setProPhone(''); }
  }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Shield className="h-4 w-4 text-primary" />
            {t('crisisCopingPlan.title')}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('crisisCopingPlan.introText')}
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <ToolHowToCard howTo={{
            summary: t('crisisCopingPlan.howToSummary'),
            steps: t('crisisCopingPlan.howToSteps', { returnObjects: true }) as string[],
          }} />
          {/* List sections */}
          {SECTIONS.map(({ key, title, subtitle, placeholder }) => (
            <div key={key} className="space-y-2">
              <div>
                <p className="text-sm font-semibold text-foreground">{title}</p>
                <p className="text-xs text-muted-foreground">{subtitle}</p>
              </div>
              <div className="space-y-1">
                {(plan[key] as string[]).map((item, i) => (
                  <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-1.5">
                    <span className="text-sm text-foreground flex-1">{item}</span>
                    <button
                      onClick={() => removeItem(key, i)}
                      aria-label={t('crisisCopingPlan.removeItem', 'Remove "{{item}}"', { item })}
                      className="text-muted-foreground hover:text-destructive"
                    ><X className="h-3 w-3" /></button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder={placeholder}
                  value={inputs[key] || ''}
                  onChange={e => setInputs(prev => ({ ...prev, [key]: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && addItem(key)}
                  className="text-sm"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={t('crisisCopingPlan.addItem', 'Add to {{title}}', { title })}
                  onClick={() => addItem(key)}
                ><Plus className="h-4 w-4" /></Button>
              </div>
            </div>
          ))}

          {/* Support contacts */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{t('crisisCopingPlan.supportContactsTitle')}</p>
            <p className="text-xs text-muted-foreground">{t('crisisCopingPlan.supportContactsSubtitle')}</p>
            {plan.supportContacts.map((c, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-1.5">
                <span className="text-sm flex-1">{c.name} {c.phone && `. ${c.phone}`}</span>
                <button
                  onClick={() => setPlan(prev => ({ ...prev, supportContacts: prev.supportContacts.filter((_, j) => j !== i) }))}
                  aria-label={t('crisisCopingPlan.removeContact', 'Remove "{{name}}"', { name: c.name })}
                  className="text-muted-foreground hover:text-destructive"
                ><X className="h-3 w-3" /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input placeholder={t('crisisCopingPlan.namePlaceholder')} value={contactName} onChange={e => setContactName(e.target.value)} className="text-sm" />
              <Input placeholder={t('crisisCopingPlan.phonePlaceholder')} value={contactPhone} onChange={e => setContactPhone(e.target.value)} className="text-sm" />
              <Button
                size="sm"
                variant="ghost"
                aria-label={t('crisisCopingPlan.addSupportContact', 'Add support contact')}
                onClick={() => addContact('supportContacts')}
              ><Plus className="h-4 w-4" /></Button>
            </div>
          </div>

          {/* Professionals */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{t('crisisCopingPlan.professionalsTitle')}</p>
            <p className="text-xs text-muted-foreground">{t('crisisCopingPlan.professionalsSubtitle')}</p>
            {plan.professionals.map((c, i) => (
              <div key={i} className="flex items-center gap-2 bg-muted/50 rounded-md px-3 py-1.5">
                <span className="text-sm flex-1">{c.name} {c.phone && `. ${c.phone}`}</span>
                <button
                  onClick={() => setPlan(prev => ({ ...prev, professionals: prev.professionals.filter((_, j) => j !== i) }))}
                  aria-label={t('crisisCopingPlan.removeProfessional', 'Remove "{{name}}"', { name: c.name })}
                  className="text-muted-foreground hover:text-destructive"
                ><X className="h-3 w-3" /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input placeholder={t('crisisCopingPlan.serviceNamePlaceholder')} value={proName} onChange={e => setProName(e.target.value)} className="text-sm" />
              <Input placeholder={t('crisisCopingPlan.phonePlaceholder')} value={proPhone} onChange={e => setProPhone(e.target.value)} className="text-sm" />
              <Button
                size="sm"
                variant="ghost"
                aria-label={t('crisisCopingPlan.addProfessional', 'Add professional')}
                onClick={() => addContact('professionals')}
              ><Plus className="h-4 w-4" /></Button>
            </div>
          </div>

          {/* Environment safety */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{t('crisisCopingPlan.environmentSafetyTitle')}</p>
            <Textarea
              placeholder={t('crisisCopingPlan.safeEnvironmentPlaceholder')}
              value={plan.environmentSafety}
              onChange={e => setPlan(prev => ({ ...prev, environmentSafety: e.target.value }))}
              className="text-sm min-h-[60px]"
            />
          </div>

          {/* Reasons for living */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{t('crisisCopingPlan.reasonsForLivingTitle')}</p>
            <Textarea
              placeholder={t('crisisCopingPlan.reasonsPlaceholder')}
              value={plan.reasonsForLiving}
              onChange={e => setPlan(prev => ({ ...prev, reasonsForLiving: e.target.value }))}
              className="text-sm min-h-[60px]"
            />
          </div>

          <Button onClick={savePlan} className="w-full">
            <Save className="h-4 w-4 mr-2" />
            {t('crisisCopingPlan.saveSafetyPlanBtn')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
