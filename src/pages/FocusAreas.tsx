import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, X, ArrowLeft, Plus } from 'lucide-react';
import { useSmartBack } from '@/hooks/useSmartBack';

import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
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
  const { t, i18n } = useTranslation('dashboard');
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { goBack } = useSmartBack('/settings');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [customEntries, setCustomEntries] = useState<string[]>([]);
  const [customDraft, setCustomDraft] = useState('');
  const [areaContext, setAreaContext] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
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
      const { data } = await supabase
        .from('profiles')
        .select('life_experiences, custom_focus_areas, focus_area_context')
        .eq('id', user.id)
        .maybeSingle();
      if (cancelled) return;
      setSelected(new Set(flattenItemIds(data?.life_experiences)));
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
  }, [user?.id]);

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

  const defaultOpen = useMemo(() => LIFE_EXPERIENCE_GROUPS.map((g) => g.id), []);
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
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> {t('focusAreasPage.back')}
        </button>

        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-2">
          {isDetails ? t('focusAreasPage.stepTwo', 'Step 2 of 2 · Details') : t('focusAreasPage.stepOne', 'Step 1 of 2 · Choose')}
        </p>
        <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">
          {isDetails ? t('focusAreasPage.detailsTitle', 'Tell us a little more') : t('focusAreasPage.title')}
        </h1>
        <p className="font-display italic text-foreground/75 text-base leading-relaxed mb-6 max-w-2xl">
          {isDetails
            ? t('focusAreasPage.detailsSubtitle', 'A line for each area and a sketch of your usual day. Your steps are built around this.')
            : t('focusAreasPage.subtitle')}
        </p>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-12">
            <BrandLoader className="h-4 w-4 animate-spin" /> {t('focusAreasPage.loading')}
          </div>
        ) : (
          <>
            {!isDetails && (<>
            <Accordion type="single" collapsible defaultValue={Array.isArray(defaultOpen) ? defaultOpen[0] : (defaultOpen as any)} className="space-y-2">
              {LIFE_EXPERIENCE_GROUPS.map((group) => (
                <AccordionItem key={group.id} value={group.id} className="border-b border-border/60">
                  <AccordionTrigger className="hover:no-underline py-4">
                    <span className="font-display italic text-lg text-foreground text-left">
                      {getGroupTitle(t, group.id)}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6">
                    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                      {group.items.map((item) => {
                        const isSelected = selected.has(item.id);
                        return (
                          <div
                            key={item.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => toggle(item.id)}
                            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(item.id); } }}
                            className={cn(
                              'relative text-left p-3 rounded-xl border min-h-[52px] transition-all active:scale-[0.98] cursor-pointer',
                              isSelected
                                ? 'border-primary bg-primary/8'
                                : 'border-border bg-card hover:border-primary/40',
                            )}
                          >
                            {isSelected && (
                              <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                            <span className={cn(
                              'block text-sm leading-snug pr-5',
                              isSelected ? 'text-primary font-medium' : 'text-foreground',
                            )}>
                              {getItemLabel(t, group.id, item.id)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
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
                  <h2 className="font-display italic text-lg text-foreground mb-1">{t('focusAreasPage.contextTitle', 'A little more, if you like')}</h2>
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
              <h2 className="font-display italic text-lg text-foreground mb-1">{t('focusAreasPage.myDayTitle', 'Your usual day')}</h2>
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
            {!isDetails && <section className="mt-8 pt-6 border-t border-border/60">
              <h2 className="font-display italic text-lg text-foreground mb-3">{t('focusAreasPage.somethingElse')}</h2>
              <div className="flex gap-2 mb-3">
                <Input
                  value={customDraft}
                  onChange={(e) => setCustomDraft(e.target.value.slice(0, 80))}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }}
                  onBlur={() => { if (customDraft.trim()) addCustom(); }}
                  placeholder={t('focusAreasPage.customPlaceholder')}
                  maxLength={80}
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={addCustom} disabled={!customDraft.trim()}>
                  <Plus className="h-4 w-4 mr-1" /> {t('focusAreasPage.add')}
                </Button>
              </div>
              {customEntries.length > 0 && (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                  {customEntries.map((entry) => (
                    <div
                      key={entry}
                      className="relative p-3 pr-8 rounded-xl border border-primary bg-primary/8 text-sm text-primary font-medium min-h-[52px]"
                    >
                      <span className="block pr-1">{entry}</span>
                      <button
                        type="button"
                        onClick={() => removeCustom(entry)}
                        aria-label={t('focusAreasPage.remove')}
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-primary font-medium inline-flex items-center gap-1">
                {t('focusAreasPage.selectedCount', { count: totalCount })} ·
                <span className="text-muted-foreground font-normal inline-block min-w-[9.5rem] transition-opacity duration-300">
                  {saveVisible ? t('focusAreasPage.saving') : t('focusAreasPage.savedAutomatically')}
                </span>
              </span>
            </div>
            {isDetails ? (
              <Button onClick={handleDone} className="w-full" size="lg">
                {t('focusAreasPage.showMySteps', 'Save and show my steps')}
              </Button>
            ) : (
              <Button onClick={goToDetails} className="w-full" size="lg" disabled={totalCount === 0}>
                {t('focusAreasPage.continueToDetails', 'Continue to details')}
              </Button>
            )}
          </div>
        </div>
      )}
    </SoftTransition>
  );
}
