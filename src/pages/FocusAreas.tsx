import { useSay } from '@/i18n/plain';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { SelfHarmHelpNote } from '@/components/onboarding/SelfHarmHelpNote';
import { SELF_HARM_ITEM_ID } from '@/lib/lifeExperiences';
import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, X, ArrowLeft } from 'lucide-react';
import { useSmartBack } from '@/hooks/useSmartBack';

import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import {
  LIFE_EXPERIENCE_GROUPS,
  flattenItemIds,
  getGroupTitle,
  getItemLabel,
  type LifeExperienceGroup,
} from '@/lib/lifeExperiences';
import { cn } from '@/lib/utils';
import { useQueryClient } from '@tanstack/react-query';
import { markFocusPlanDirty, clearFocusPlanDirty, setFocusRegenInFlight } from '@/lib/focusPlanDirty';
import { invokeFn } from '@/lib/invokeFn';
import { MOMENT_IMAGES } from '@/lib/momentImages';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

const GROUP_IMAGE: Partial<Record<LifeExperienceGroup, string>> = {
  daily_life_and_self: MOMENT_IMAGES['overthinking-exhaustion'],
  relationships: MOMENT_IMAGES['disappointing-people'],
  loss_and_change: MOMENT_IMAGES['lonely'],
  identity_and_meaning: MOMENT_IMAGES['self-doubt'],
  work_and_money: MOMENT_IMAGES['control-everything'],
  trauma_and_past: MOMENT_IMAGES['ashamed'],
  parenthood: MOMENT_IMAGES['asking-for-help'],
  big_life_moments: MOMENT_IMAGES['life-figured-out'],
  hidden_struggles: MOMENT_IMAGES['numb'],
  anxiety_and_fear: MOMENT_IMAGES['panicky'],
  health_and_body: MOMENT_IMAGES['rest-guilt'],
  habits_and_coping: MOMENT_IMAGES['restless'],
  belonging_and_identity: MOMENT_IMAGES['lonely'],
};
/** A long list starts with this many; the rest opens with a tap. */
const SHOWN_FIRST = 5;
/** What the longest lists open on: five that differ, because several further down say nearly the same. */
const FIRST_CHOICES: Partial<Record<LifeExperienceGroup, string[]>> = {
  daily_life_and_self: ['cant_switch_mind_off', 'feel_overwhelmed', 'sleep_stopped_working', 'feel_stuck', 'burnt_out'],
  relationships: ['breakup_or_divorce', 'conflict_with_family', 'feel_lonely', 'worried_about_relationship', 'struggling_to_trust'],
  identity_and_meaning: ['not_good_enough', 'low_confidence', 'imposter_syndrome', 'body_image', 'dont_know_who_i_am'],
  work_and_money: ['work_stressing_me', 'worried_about_money', 'job_loss_or_change', 'struggling_motivation', 'unsure_about_future'],
};
/** Chosen ones first, then the ones most people start from, then the rest. */
function orderedItems(group: (typeof LIFE_EXPERIENCE_GROUPS)[number], chosen: Set<string>) {
  const common = FIRST_CHOICES[group.id] ?? [];
  const place = (id: string) => (chosen.has(id) ? 0 : common.includes(id) ? 1 : 2);
  return [...group.items].sort((a, b) => place(a.id) - place(b.id));
}
const GROUP_SHORT: Partial<Record<LifeExperienceGroup, string>> = {
  daily_life_and_self: 'Daily life',
  relationships: 'Relationships',
  loss_and_change: 'Loss',
  identity_and_meaning: 'Self-worth',
  work_and_money: 'Work & money',
  trauma_and_past: 'The past',
  parenthood: 'Parenting',
  big_life_moments: 'Big changes',
  hidden_struggles: 'Unspoken',
  anxiety_and_fear: 'Anxiety',
  health_and_body: 'Health',
  habits_and_coping: 'Habits',
  belonging_and_identity: 'Belonging',
};

// One background regenerate shortly after the last change, so the dashboard
// already has the fresh plan when the person gets there.
let focusRun: Promise<unknown> | null = null;
function scheduleRegenerate(language: string, lifeIds: string[], customs: string[]) {
  {
    const run: Promise<unknown> = invokeFn('generate-focus-plan', { force: true, local_hour: new Date().getHours(), language, life_experiences: lifeIds, custom_focus_areas: customs })
      .then(() => { if (focusRun !== run) return; clearFocusPlanDirty(); try { window.dispatchEvent(new CustomEvent('theralink:focus-plan-ready')); } catch { /* ignore */ } })
      .catch(() => {})
      .finally(() => { if (focusRun === run) setFocusRegenInFlight(null); });
    focusRun = run;
    setFocusRegenInFlight(run);
  }
}

export default function FocusAreas() {
  usePageMeta(PAGE_META.focusAreas);
  const { t, i18n } = useTranslation('dashboard');
  const say = useSay();
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { goBack } = useSmartBack('/settings');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // What was ticked when this list opened. It decides the order, so rows never move while someone is tapping them.
  const [chosenOnOpen, setChosenOnOpen] = useState<Set<string>>(new Set());
  const [customEntries, setCustomEntries] = useState<string[]>([]);
  const [customDraft, setCustomDraft] = useState('');
  const [areaContext, setAreaContext] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [saving, setSaving] = useState(false);
  const [saveVisible, setSaveVisible] = useState(false);
  useEffect(() => {
    if (saving) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- genuine timing sync, not derivable during render: visibility must stay true immediately but turn off only after a 600ms debounce below
      setSaveVisible(true);
      return;
    }
    const id = window.setTimeout(() => setSaveVisible(false), 600);
    return () => window.clearTimeout(id);
  }, [saving]);
  const saveTimer = useRef<number | null>(null);

  // Load current
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) { setLoading(false); return; }
      const { data, error } = await supabase
        .from('profiles')
        .select('life_experiences, custom_focus_areas, focus_area_context')
        .eq('id', user.id)
        .maybeSingle();
      if (cancelled) return;
      // Choosing again from an empty list would replace what was saved.
      if (error) { setLoadFailed(true); setLoading(false); return; }
      const saved = new Set(flattenItemIds(data?.life_experiences));
      setSelected(saved);
      setChosenOnOpen(saved);
      setCustomEntries(((data?.custom_focus_areas as string[] | null) ?? []).filter(Boolean));
      const storedContext = data?.focus_area_context;
      setAreaContext(
        storedContext && typeof storedContext === 'object' && !Array.isArray(storedContext)
          ? (storedContext as Record<string, string>)
          : {},
      );
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user?.id, attempt, setLoadFailed]);

  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  // eslint-disable-next-line react-hooks/preserve-manual-memoization -- deliberately depends on user?.id, not the whole user object, to avoid recreating persist when the user reference churns without id changing; the body only ever reads user.id
  const persist = useCallback(async (next: Set<string>, customs: string[], context: Record<string, string>) => {
    if (!user?.id) return;
    // Re-group into UserLifeExperience[] shape
    const grouped: { group: LifeExperienceGroup; items: string[] }[] = [];
    LIFE_EXPERIENCE_GROUPS.forEach((g) => {
      const items = g.items.map((i) => i.id).filter((id) => next.has(id));
      if (items.length) grouped.push({ group: g.id, items });
    });
    // Drop context for areas no longer selected, so a later re-selection asks fresh.
    const prunedContext = Object.fromEntries(
      Object.entries(context).filter(([id, v]) => (id === '__my_day' || next.has(id) || customs.includes(id)) && typeof v === 'string' && v.trim()),
    );
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        life_experiences: grouped,
        custom_focus_areas: customs,
        focus_area_context: prunedContext,
        focus_areas_updated_at: new Date().toISOString(),
      } as any)
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: t('focusAreasPage.saveFailed'), description: error.message, variant: 'destructive' });
      return;
    }
    if (typeof refreshProfile === 'function') await refreshProfile();
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['dashboard-data'] }),
      queryClient.invalidateQueries({ queryKey: ['progress-story'] }),
    ]);
    // Mark today's plan dirty so the next time Today's Focus mounts (almost
    // always the dashboard, immediately after this save), it knows to force
    // a real regenerate instead of serving its own or the edge function's
    // cached pre-edit plan. See useFocusActionPlan.ts's `load()` — it reads
    // this flag and passes `force: true` through to the edge function.
    markFocusPlanDirty();
    try { window.dispatchEvent(new CustomEvent('theralink:focus-areas-changed')); } catch { /* ignore */ }
    // Only one regenerate: the Today's Focus card does it when it next opens,
    // so steps never appear and then swap a few seconds later.
    scheduleRegenerate(i18n.language, Array.from(next), customs);
  }, [user?.id, toast, refreshProfile, queryClient, t, i18n.language]);



  // A pending debounce must never be lost by leaving the screen.
  const pendingRef = useRef<{ next: Set<string>; customs: string[]; context: Record<string, string> } | null>(null);
  const persistRef = useRef(persist);
  useEffect(() => { persistRef.current = persist; }, [persist]);
  const flushSave = useCallback(() => {
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = null;
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (!pending) return saveQueue.current;
    const save = persistRef.current;
    // Writes must finish in order: an older slow save cannot replace newer details.
    saveQueue.current = saveQueue.current.catch(() => {}).then(() => save(pending.next, pending.customs, pending.context));
    return saveQueue.current;
  }, []);
  useEffect(() => () => { void flushSave(); }, [flushSave]);

  const scheduleSave = useCallback((next: Set<string>, customs: string[], context: Record<string, string>, delay = 400) => {
    pendingRef.current = { next, customs, context };
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => { void flushSave(); }, delay);
  }, [flushSave]);

  // Inline context: typed under each situational or written-in focus area,
  // saved as they type so Today's Focus can tailor steps to it.
  const updateContext = (key: string, value: string) => {
    const nextCtx = { ...areaContext, [key]: value.slice(0, key === '__my_day' ? 500 : 300) };
    setAreaContext(nextCtx);
    scheduleSave(selected, customEntries, nextCtx, 900);
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      scheduleSave(next, customEntries, areaContext);
      return next;
    });
  };

  const addCustom = () => {
    const v = customDraft.trim().slice(0, 80);
    if (!v) return;
    if (customEntries.includes(v)) { setCustomDraft(''); return; }
    const next = [...customEntries, v];
    setCustomEntries(next);
    setCustomDraft('');
    scheduleSave(selected, next, areaContext);
  };

  const removeCustom = (v: string) => {
    const next = customEntries.filter((c) => c !== v);
    setCustomEntries(next);
    scheduleSave(selected, next, areaContext);
  };

  const draftValue = customDraft.trim().slice(0, 80);
  const draftCounts = !!draftValue && !customEntries.includes(draftValue);
  const totalCount = selected.size + customEntries.length + (draftCounts ? 1 : 0);

  // Changes save automatically as they're made — that's the one save
  // mechanism this page has (see scheduleSave/persist above). Done never
  // saves anything itself; it only has to make sure anything not yet
  // flushed (e.g. draft text typed but not yet committed) goes through
  // that same pipeline before navigating away, so there's no second,
  // competing "save on Done" path to reason about.
  const finishDone = useCallback(() => {
    const returnTo = searchParams.get('returnTo');
    navigate(returnTo?.startsWith('/') ? returnTo : '/dashboard', { replace: true });
  }, [searchParams, navigate]);

  const handleDone = () => {
    // Something typed but not yet added still counts as a focus area.
    if (draftCounts) {
      const customs = [...customEntries, draftValue];
      setCustomEntries(customs);
      setCustomDraft('');
      // Schedules the save and leaves (via pendingRef) for the unmount
      // cleanup effect to flush immediately, since navigate() below
      // unmounts this page before the debounce would otherwise fire.
      scheduleSave(selected, customs, areaContext, 0);
    }
    finishDone();
  };

  const isDetails = searchParams.get('step') === 'details';
  const goToDetails = () => {
    if (draftCounts) {
      const customs = [...customEntries, draftValue];
      setCustomEntries(customs);
      setCustomDraft('');
      scheduleSave(selected, customs, areaContext, 0);
    }
    const next = new URLSearchParams(searchParams);
    next.set('step', 'details');
    navigate(`/profile/focus-areas?${next.toString()}`);
    window.scrollTo({ top: 0 });
  };

  // Areas whose full list is open.
  const [fullLists, setFullLists] = useState<LifeExperienceGroup[]>([]);
  const showFullList = (id: LifeExperienceGroup) => setFullLists((prev) => (prev.includes(id) ? prev : [...prev, id]));
  const focusOnOpen = useRef(false);
  const [activeGroup, setActiveGroup] = useState<LifeExperienceGroup>(LIFE_EXPERIENCE_GROUPS[0].id);
  const contextRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const scrollToContext = (key: string) => {
    const el = contextRefs.current[key];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus();
  };

  return (
    <SoftTransition className="min-h-screen bg-background pb-32">
      {/* head handled at app level */}

      <div className="w-full max-w-screen-2xl mx-auto px-5 lg:px-8 pt-5">
        <button
          type="button"
          onClick={() => goBack()}
          aria-label={t('focusAreasPage.back')}
          className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-sm hover:bg-muted"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <h1 className="font-display text-3xl leading-tight text-foreground md:text-4xl">
          {isDetails ? t('focusAreasPage.detailsTitle', 'Tell us a little more') : t('focusAreasPage.titlePlain', 'What would you like help with?')}
        </h1>
        <p className="mt-2 mb-6 text-[15px] text-muted-foreground">
          {isDetails
            ? t('focusAreasPage.detailsSubtitlePlain', 'Optional. It helps your daily steps fit your life.')
            : t('focusAreasPage.subtitlePlain', 'Pick as many as fit. You can change this anytime.')}
        </p>

        {loadFailed ? (
          <LoadFailed onRetry={() => { setLoading(true); retry(); }} />
        ) : loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-12">
            <BrandLoader className="h-4 w-4 animate-spin" /> {t('focusAreasPage.loading')}
          </div>
        ) : (
          <>
            {!isDetails && (<>
            <div className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label={t('focusAreasPage.areasLabel', 'Areas')}>
              {LIFE_EXPERIENCE_GROUPS.map((group) => {
                const active = group.id === activeGroup;
                const count = group.items.filter((i) => selected.has(i.id)).length;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => { setChosenOnOpen(new Set(selected)); setActiveGroup(group.id); }}
                    className="w-[76px] shrink-0 text-center focus-visible:outline-none"
                  >
                    <span className={cn(
                      'relative mx-auto block h-[72px] w-[72px] overflow-hidden rounded-full border-[3px] transition-colors',
                      active ? 'border-forest' : 'border-transparent',
                    )}>
                      {GROUP_IMAGE[group.id] && <img src={GROUP_IMAGE[group.id]} alt="" width={144} height={144} className="h-full w-full object-cover" />}
                      {count > 0 && (
                        <span className="absolute bottom-0.5 right-0.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-forest px-1.5 text-[11px] font-semibold text-background">{count}</span>
                      )}
                    </span>
                    <span className={cn('mt-1.5 block text-[12px] leading-tight', active ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                      {GROUP_SHORT[group.id] ? say(GROUP_SHORT[group.id]!) : getGroupTitle(t, group.id)}
                    </span>
                  </button>
                );
              })}
            </div>

            {(() => {
              const group = LIFE_EXPERIENCE_GROUPS.find((g) => g.id === activeGroup) ?? LIFE_EXPERIENCE_GROUPS[0];
              const items = orderedItems(group, chosenOnOpen);
              // Everything already chosen shows, however many that is.
              const first = Math.max(SHOWN_FIRST, items.filter((i) => chosenOnOpen.has(i.id)).length);
              const full = items.length <= first + 1 || fullLists.includes(group.id);
              return (
                <section aria-labelledby="focus-group-title" className="mt-4 max-w-2xl overflow-hidden rounded-3xl border border-card-border bg-card">
                  <h2 id="focus-group-title" className="sr-only">{getGroupTitle(t, group.id)}</h2>
                  <ul>
                    {(full ? items : items.slice(0, first)).map((item, index) => {
                      const isSelected = selected.has(item.id);
                      return (
                        <li key={item.id} className="border-t border-card-border first:border-t-0">
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            ref={index === first ? (el) => { if (el && focusOnOpen.current) { focusOnOpen.current = false; el.focus(); } } : undefined}
                            onClick={() => toggle(item.id)}
                            className={cn(
                              'flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-start text-base transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest',
                              isSelected ? 'bg-forest/[0.07] font-medium text-foreground' : 'text-foreground hover:bg-muted/50',
                            )}
                          >
                            <span>{getItemLabel(t, group.id, item.id)}</span>
                            <span className={cn(
                              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                              isSelected ? 'bg-forest text-background' : 'border-[1.5px] border-muted-foreground/40',
                            )} aria-hidden="true">
                              {isSelected && <Check className="h-3.5 w-3.5" />}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  {!full && (
                    <button
                      type="button"
                      onClick={() => { focusOnOpen.current = true; showFullList(group.id); }}
                      className="flex min-h-[52px] w-full items-center border-t border-card-border px-4 text-base font-semibold text-forest hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest"
                    >
                      {say('Show more')}
                    </button>
                  )}
                </section>
              );
            })()}
            {selected.has(SELF_HARM_ITEM_ID) && <div className="mt-4 max-w-2xl"><SelfHarmHelpNote /></div>}
            </>)}

            {isDetails && (() => {
              const items: { key: string; label: string }[] = [];
              LIFE_EXPERIENCE_GROUPS.forEach((g) => g.items.forEach((item) => {
                if (selected.has(item.id)) items.push({ key: item.id, label: getItemLabel(t, g.id, item.id) });
              }));
              customEntries.forEach((e) => items.push({ key: e, label: e }));
              if (items.length === 0) return null;
              return (
                <section className="mt-8 pt-6 border-t border-border/60">
                  <h2 className="font-display text-lg text-foreground mb-1">{t('focusAreasPage.contextTitle', 'A little more, if you like')}</h2>
                  <p className="text-sm text-muted-foreground mb-4">{t('focusAreasPage.contextSubtitle', "Optional. A line about what's happening helps Today's Focus give steps that fit you.")}</p>
                  <div className="grid gap-4 lg:grid-cols-2">
                    {items.map(({ key, label }) => (
                      <label key={key} className="block">
                        <span className="text-sm font-medium text-foreground">{label}</span>
                        <Textarea
                          ref={(el) => { contextRefs.current[key] = el; }}
                          value={areaContext[key] ?? ''}
                          // eslint-disable-next-line react-hooks/refs -- updateContext never reads contextRefs; the ref callback above runs at commit time (not render), and this onChange handler only runs on user input
                          onChange={(e) => updateContext(key, e.target.value)}
                          placeholder={t('focusAreasPage.contextPlaceholder', "What's happening right now with this?")}
                          maxLength={300}
                          rows={2}
                          className="mt-1.5"
                        />
                      </label>
                    ))}
                  </div>
                </section>
              );
            })()}

            {isDetails && <section className="mt-8 pt-6 border-t border-border/60">
              <h2 className="font-display text-lg text-foreground mb-1">{t('focusAreasPage.myDayTitle', 'Your usual day')}</h2>
              <p className="text-sm text-muted-foreground mb-3">{t('focusAreasPage.myDayHint', 'When you wake, work or study, who you are with, your evenings and when you sleep. Today\'s steps are fitted around this.')}</p>
              <Textarea
                value={areaContext['__my_day'] ?? ''}
                onChange={(e) => updateContext('__my_day', e.target.value)}
                placeholder={t('focusAreasPage.myDayPlaceholder', 'e.g. Up at 7, commute 8 to 9, work until 5, gym on Tuesdays, kids in bed by 8, sleep around 11')}
                maxLength={500}
                rows={4}
              />
            </section>}

            {/* Something else */}
            {!isDetails && <section aria-labelledby="focus-own-title" className="mt-6 max-w-2xl">
              <h2 id="focus-own-title" className="mb-2 font-display text-lg text-foreground">{t('focusAreasPage.somethingElse')}</h2>
              {customEntries.length > 0 && (
                <ul className="mb-3 overflow-hidden rounded-3xl border border-card-border bg-card">
                  {customEntries.map((entry) => (
                    <li key={entry} className="flex min-h-[52px] items-center justify-between gap-3 border-t border-card-border bg-forest/[0.07] ps-4 pe-1 text-base font-medium text-foreground first:border-t-0">
                      <span className="min-w-0 break-words py-3">{entry}</span>
                      <button
                        type="button"
                        onClick={() => removeCustom(entry)}
                        aria-label={`${t('focusAreasPage.remove')}: ${entry}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-2">
                <Input
                  value={customDraft}
                  onChange={(e) => setCustomDraft(e.target.value.slice(0, 80))}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
                  onBlur={() => { if (customDraft.trim()) addCustom(); }}
                  placeholder={t('focusAreasPage.customPlaceholder')}
                  aria-labelledby="focus-own-title"
                  maxLength={80}
                  className="h-12 flex-1 text-base"
                />
                <Button type="button" variant="outline" onClick={addCustom} disabled={!customDraft.trim()} className="h-12">
                  {t('focusAreasPage.add')}
                </Button>
              </div>
            </section>}
            {isDetails && totalCount === 0 && (
              <p className="text-sm text-muted-foreground">{t('focusAreasPage.noneChosen', 'Choose at least one area first.')}</p>
            )}
          </>
        )}
      </div>

      {/* Sticky footer */}
      {!loading && (
        <div className="fixed bottom-0 inset-x-0 bg-background/95 backdrop-blur border-t border-border/60 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-2xl items-center gap-3">
            <span className="min-w-0 flex-1 text-[13px] text-muted-foreground">
              {totalCount === 0 && !isDetails
                ? t('focusAreasPage.chooseOne', 'Choose at least one')
                : <><span className="font-semibold text-forest">{t('focusAreasPage.chosenCount', { count: totalCount, defaultValue: '{{count}} chosen' })}</span> · {saveVisible ? t('focusAreasPage.saving') : t('focusAreasPage.savedShort', 'Saved')}</>}
            </span>
            {isDetails ? (
              <Button onClick={handleDone} className="rounded-full px-6" size="lg">
                {t('focusAreasPage.showMySteps', 'Save and show my steps')}
              </Button>
            ) : (
              <Button onClick={goToDetails} className="rounded-full px-6" size="lg" disabled={totalCount === 0}>
                {t('focusAreasPage.continue', 'Continue')}
              </Button>
            )}
          </div>
        </div>
      )}
    </SoftTransition>
  );
}
