import { keepPhoneOrder } from '@/lib/phoneDirection';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { notifySaved } from '@/lib/notifySaved';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useTranslation } from 'react-i18next';
import { mainButton, StepActions, stepInput, quietButton } from '@/components/layout/StepParts';
import { useSay } from '@/i18n/plain';
import { StepScreen } from '../real/Parts';
import { useToolFrame } from '../toolFrame';
import { toast } from '@/hooks/use-toast';
import { telHref } from '@/lib/crisisDirectory';
import { EMPTY_CRISIS_PLAN, hasCrisisPlan, readLocalCrisisPlan, toCrisisPlan, writeLocalCrisisPlan, type CrisisPlan } from '@/lib/crisisPlan';

type Page =
  | { kind: 'list'; key: 'warningSignals' | 'internalCopingStrategies' | 'distractionPeople' | 'distractionPlaces' }
  | { kind: 'people'; key: 'supportContacts' | 'professionals' }
  | { kind: 'text'; key: 'environmentSafety' | 'reasonsForLiving' };
const PAGES: Page[] = [
  { kind: 'list', key: 'warningSignals' }, { kind: 'list', key: 'internalCopingStrategies' },
  { kind: 'list', key: 'distractionPeople' }, { kind: 'list', key: 'distractionPlaces' },
  { kind: 'people', key: 'supportContacts' }, { kind: 'people', key: 'professionals' },
  { kind: 'text', key: 'environmentSafety' }, { kind: 'text', key: 'reasonsForLiving' },
];
/** The titles are numbered in the translations; the pages say where you are already. */
const plain = (title: string) => title.replace(/^\s*[\p{Nd}]+\s*[.．、)]\s*/u, '');

function CallLink({ phone }: { phone: string }) {
  if (!/\d/.test(phone)) return null;
  return <> · <a href={telHref(phone)} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">{keepPhoneOrder(phone)}</a></>;
}

/** The crisis plan: one part a page the first time, then the whole plan with each part editable. */
export function CrisisCopingPlan() {
  const { t } = useTranslation('tools');
  const say = useSay();
  const words: Record<Page['key'], { title: string; subtitle?: string; placeholder: string }> = {
    warningSignals: section('warningSignals'), internalCopingStrategies: section('internalCoping'),
    distractionPeople: section('distractionPeople'), distractionPlaces: section('distractionPlaces'),
    supportContacts: { title: plain(t('crisisCopingPlan.supportContactsTitle')), subtitle: t('crisisCopingPlan.supportContactsSubtitle'), placeholder: t('crisisCopingPlan.namePlaceholder') },
    professionals: { title: plain(t('crisisCopingPlan.professionalsTitle')), subtitle: t('crisisCopingPlan.professionalsSubtitle'), placeholder: t('crisisCopingPlan.serviceNamePlaceholder') },
    environmentSafety: { title: plain(t('crisisCopingPlan.environmentSafetyTitle')), placeholder: t('crisisCopingPlan.safeEnvironmentPlaceholder') },
    reasonsForLiving: { title: plain(t('crisisCopingPlan.reasonsForLivingTitle')), placeholder: t('crisisCopingPlan.reasonsPlaceholder') },
  };
  function section(key: string) {
    return { title: plain(t(`crisisCopingPlan.sections.${key}.title`)), subtitle: t(`crisisCopingPlan.sections.${key}.subtitle`), placeholder: t(`crisisCopingPlan.sections.${key}.placeholder`) };
  }
  const { user } = useAuth();
  const [plan, setPlan] = useState<CrisisPlan>(EMPTY_CRISIS_PLAN);
  /** The part that is open; null shows the whole plan. */
  const [at, setAt] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  const [typed, setTyped] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const opened = useRef('');
  useToolFrame(at === null ? 'intro' : 'steps', at !== null && !!typed.trim());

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

  /** What is on screen, with a name or line typed but not added. */
  function withTyped(): CrisisPlan {
    const page = PAGES[at ?? 0];
    const text = typed.trim();
    if (!text) return plan;
    if (page.kind === 'list') return { ...plan, [page.key]: [...plan[page.key], text] };
    if (page.kind === 'people') return { ...plan, [page.key]: [...plan[page.key], { name: text, phone: phone.trim() }] };
    return plan;
  }
  function add() { setPlan(withTyped()); setTyped(''); setPhone(''); }

  async function saveInAccount(next: CrisisPlan) {
    if (!user) return;
    const onDevice = writeLocalCrisisPlan(user.id, next, true);
    if (await storeInAccount(next, user.id)) { notifySaved(t('crisisCopingPlan.toastSavedTitle')); return; }
    if (!onDevice) { notifySaveFailed(); return; }
    toast({
      title: t('crisisCopingPlan.savedOnDevice', 'Saved on this device'),
      description: t('crisisCopingPlan.savedOnDeviceBody', 'You can open it here any time. It will be added to your account when you next open it online.'),
    });
  }

  /** Every page is kept on this device at once; the account gets the plan when they finish. */
  async function onward() {
    if (!user || at === null || saving) return;
    const next = withTyped();
    setPlan(next); setTyped(''); setPhone('');
    if (walking && at < PAGES.length - 1) { writeLocalCrisisPlan(user.id, next, true); setAt(at + 1); return; }
    setSaving(true);
    await saveInAccount(next);
    setSaving(false);
    setWalking(false);
    setAt(null);
  }

  function back() {
    const next = withTyped();
    setPlan(next); setTyped(''); setPhone('');
    if (walking && at) { setAt(at - 1); return; }
    // Leaving a page never loses what is on it.
    if (JSON.stringify(next) !== opened.current) void saveInAccount(next);
    setWalking(false);
    setAt(null);
  }
  function open(page: number, walk = false) { opened.current = JSON.stringify(plan); setWalking(walk); setAt(page); }

  if (loading) {
    return <div className="flex justify-center p-8"><BrandLoader className="h-6 w-6" /></div>;
  }

  if (at !== null) {
    const page = PAGES[at];
    const { title, subtitle } = words[page.key];
    return (
      <StepScreen onBack={back} title={title} {...(walking ? { at, of: PAGES.length } : {})}>
        {subtitle && <p className="mt-2 text-[16px] leading-relaxed text-muted-foreground">{subtitle}</p>}
        {page.kind === 'text' ? (
          <Textarea aria-label={title} placeholder={words[page.key].placeholder} value={plan[page.key]}
            onChange={(e) => setPlan((prev) => ({ ...prev, [page.key]: e.target.value }))} className={`${stepInput} mt-6 min-h-[130px]`} />
        ) : (
          <>
            {plan[page.key].length > 0 && (
              <ul className="mt-5 divide-y divide-card-border">
                {plan[page.key].map((item, i) => {
                  const name = typeof item === 'string' ? item : item.name;
                  return (
                    <li key={`${name}-${i}`} className="flex min-h-[54px] items-center gap-3 py-1.5">
                      <span className="min-w-0 flex-1 break-words text-[17px] text-foreground">{name}{typeof item !== 'string' && <CallLink phone={item.phone} />}</span>
                      <button type="button" onClick={() => setPlan((prev) => ({ ...prev, [page.key]: (prev[page.key] as unknown[]).filter((_, j) => j !== i) }))}
                        aria-label={t('crisisCopingPlan.removeItem', 'Remove "{{item}}"', { item: name })} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <form className="mt-5 flex items-start gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
              <div className="grid min-w-0 flex-1 gap-2">
                <Input aria-label={page.kind === 'people' ? words[page.key].placeholder : title} placeholder={words[page.key].placeholder} value={typed} onChange={(e) => setTyped(e.target.value)} className={stepInput} />
                {page.kind === 'people' && <Input type="tel" maxLength={40} aria-label={t('crisisCopingPlan.phonePlaceholder')} placeholder={t('crisisCopingPlan.phonePlaceholder')} value={phone} onChange={(e) => setPhone(e.target.value)} className={stepInput} />}
              </div>
              <Button type="submit" size="icon" disabled={!typed.trim()} aria-label={t('crisisCopingPlan.addItem', 'Add to {{title}}', { title })} className="h-[54px] w-[54px] shrink-0 rounded-full"><Plus className="h-5 w-5" aria-hidden="true" /></Button>
            </form>
          </>
        )}
        <StepActions>
          <button type="button" onClick={() => void onward()} disabled={saving} className={mainButton}>
            {walking && at < PAGES.length - 1 ? say('Next') : t('crisisCopingPlan.saveSafetyPlanBtn')}
          </button>
        </StepActions>
      </StepScreen>
    );
  }

  const made = hasCrisisPlan(plan);
  return (
    <div className="mx-auto w-full max-w-2xl">
      {!made ? (
        <>
          <p className="text-[17px] leading-[1.6] text-foreground">{t('crisisCopingPlan.howToSummary')}</p>
          <StepActions>
            <button type="button" onClick={() => open(0, true)} className={mainButton}>{say('Begin')}</button>
            <Link to="/get-help" className={quietButton}>{say('Get urgent human support')}</Link>
          </StepActions>
        </>
      ) : (
        <ul className="mt-5 divide-y divide-card-border">
          {PAGES.map((page, i) => (
            <li key={page.key} className="flex items-start gap-3 py-4 first:pt-0">
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-[14.5px] font-normal text-muted-foreground">{words[page.key].title}</h3>
                <div className="mt-1 break-words text-[17px] leading-[1.45] text-foreground">
                  {page.kind === 'text' ? <p className="whitespace-pre-line">{plan[page.key]}</p>
                    : plan[page.key].map((item, n) => <p key={n}>{typeof item === 'string' ? item : <>{item.name}<CallLink phone={item.phone} /></>}</p>)}
                </div>
              </div>
              <button type="button" onClick={() => open(i)} aria-label={`${say('Edit')}: ${words[page.key].title}`} className="-mr-2 inline-flex min-h-11 shrink-0 items-center px-2 text-[15px] font-semibold text-forest underline underline-offset-4 dark:text-foreground">{say('Edit')}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
