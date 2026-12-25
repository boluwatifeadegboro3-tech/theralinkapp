import { keepPhoneOrder } from '@/lib/phoneDirection';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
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
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { telHref } from '@/lib/crisisDirectory';
import { EMPTY_CRISIS_PLAN, readLocalCrisisPlan, toCrisisPlan, writeLocalCrisisPlan, type CrisisPlan } from '@/lib/crisisPlan';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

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
  const [plan, setPlan] = useState<CrisisPlan>(EMPTY_CRISIS_PLAN);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [proName, setProName] = useState('');
  const [proPhone, setProPhone] = useState('');
  const [loading, setLoading] = useState(true);

  async function storeInAccount(next: CrisisPlan, userId: string) {
    const { error } = await saveToolEntry({ userId, toolType: 'crisis_coping_plan', entryData: next });
    if (!error) writeLocalCrisisPlan(userId, next, false);
    return !error;
  }

  async function loadPlan() {
    if (!user) return;
    // This device's copy opens straight away, with or without internet.
    const local = readLocalCrisisPlan(user.id);
    if (local) { setPlan(local.plan); setLoading(false); }
    // Written while offline: it is the newest version, so send it up rather than replace it.
    if (local?.pending) { await storeInAccount(local.plan, user.id); return; }
    const { data } = await supabase
      .from('user_tool_entries')
      .select('entry_data')
      .eq('user_id', user.id)
      .eq('tool_type', 'crisis_coping_plan')
      .order('created_at', { ascending: false })
      .limit(1);

    if (data?.[0]?.entry_data) {
      const saved = toCrisisPlan(data[0].entry_data);
      writeLocalCrisisPlan(user.id, saved, false);
      // Never replace something already being edited.
      if (!local) setPlan(saved);
      else setPlan((cur) => (JSON.stringify(cur) === JSON.stringify(local.plan) ? saved : cur));
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per person; loadPlan is recreated every render
  }, [user?.id]);

  async function savePlan() {
    if (!user) return;
    // A name or line typed but not added with + is kept too.
    const next: CrisisPlan = {
      ...plan,
      ...Object.fromEntries(SECTION_FIELD_KEYS.map((k) => [k, inputs[k]?.trim() ? [...plan[k], inputs[k].trim()] : plan[k]])),
      supportContacts: contactName.trim() ? [...plan.supportContacts, { name: contactName.trim(), phone: contactPhone.trim() }] : plan.supportContacts,
      professionals: proName.trim() ? [...plan.professionals, { name: proName.trim(), phone: proPhone.trim() }] : plan.professionals,
    };
    setPlan(next);
    setInputs({}); setContactName(''); setContactPhone(''); setProName(''); setProPhone('');
    const onDevice = writeLocalCrisisPlan(user.id, next, true);
    if (await storeInAccount(next, user.id)) { notifySaved(t('crisisCopingPlan.toastSavedTitle')); return; }
    if (!onDevice) { notifySaveFailed(); return; }
    toast({
      title: t('crisisCopingPlan.savedOnDevice', 'Saved on this device'),
      description: t('crisisCopingPlan.savedOnDeviceBody', 'You can open it here any time. It will be added to your account when you next open it online.'),
    });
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
                <span className="text-sm flex-1">{c.name}{/\d/.test(c.phone) && <> · <a href={telHref(c.phone)} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{keepPhoneOrder(c.phone)}</a></>}</span>
                <button
                  onClick={() => setPlan(prev => ({ ...prev, supportContacts: prev.supportContacts.filter((_, j) => j !== i) }))}
                  aria-label={t('crisisCopingPlan.removeContact', 'Remove "{{name}}"', { name: c.name })}
                  className="text-muted-foreground hover:text-destructive"
                ><X className="h-3 w-3" /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input placeholder={t('crisisCopingPlan.namePlaceholder')} value={contactName} onChange={e => setContactName(e.target.value)} className="text-sm" />
              <Input type="tel" maxLength={40} placeholder={t('crisisCopingPlan.phonePlaceholder')} value={contactPhone} onChange={e => setContactPhone(e.target.value)} className="text-sm" />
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
                <span className="text-sm flex-1">{c.name}{/\d/.test(c.phone) && <> · <a href={telHref(c.phone)} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{keepPhoneOrder(c.phone)}</a></>}</span>
                <button
                  onClick={() => setPlan(prev => ({ ...prev, professionals: prev.professionals.filter((_, j) => j !== i) }))}
                  aria-label={t('crisisCopingPlan.removeProfessional', 'Remove "{{name}}"', { name: c.name })}
                  className="text-muted-foreground hover:text-destructive"
                ><X className="h-3 w-3" /></button>
              </div>
            ))}
            <div className="flex gap-2">
              <Input placeholder={t('crisisCopingPlan.serviceNamePlaceholder')} value={proName} onChange={e => setProName(e.target.value)} className="text-sm" />
              <Input type="tel" maxLength={40} placeholder={t('crisisCopingPlan.phonePlaceholder')} value={proPhone} onChange={e => setProPhone(e.target.value)} className="text-sm" />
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
