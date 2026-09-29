import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ArrowRight, Loader2, Check, Sparkles, NotebookPen, MessageCircle, Users } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { SoftTransition } from "@/components/transitions/SoftTransition";
import { CrisisSupportLink } from "@/components/shared/CrisisSupportLink";
import {
  LIFE_EXPERIENCE_GROUPS,
  flattenItemIds,
  getItemLabel,
} from "@/lib/lifeExperiences";
import { cn } from "@/lib/utils";

type NeedType = "calm_body" | "make_sense" | "be_heard";

interface PathPlan {
  acknowledgement: string;
  insight: string;
  reset: { toolId: string; route: string; title: string; why: string };
  journalPrompt: string;
  circleTag: string | null;
  gentleNextStep: string;
}

export default function SupportPath() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const allItemLabels = useMemo(() => {
    const m = new Map<string, string>();
    LIFE_EXPERIENCE_GROUPS.forEach((g) => g.items.forEach((i) => m.set(i.id, getItemLabel(t, g.id, i.id))));
    return m;
  }, [t]);

  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [customs, setCustoms] = useState<string[]>([]);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  const [topItem, setTopItem] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number>(5);
  const [needType, setNeedType] = useState<NeedType | null>(null);

  const [plan, setPlan] = useState<PathPlan | null>(null);
  const [building, setBuilding] = useState(false);

  const [entryId, setEntryId] = useState<string | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [attempts, setAttempts] = useState<number>(0);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [feelCheckFor, setFeelCheckFor] = useState<number | null>(null);
  const [escalated, setEscalated] = useState<boolean>(false);

  // Load latest selection + resume any unfinished path from today
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) { setLoading(false); return; }
      const { data } = await supabase
        .from("profiles")
        .select("life_experiences, custom_focus_areas")
        .eq("id", user.id)
        .maybeSingle();
      if (cancelled) return;
      const items = flattenItemIds(data?.life_experiences);
      const c = ((data?.custom_focus_areas as string[] | null) ?? []).filter(Boolean);
      setSelectedItems(items);
      setCustoms(c);
      if (items.length === 1) setTopItem(items[0]);
      else if (items.length === 0 && c.length === 1) setTopItem(`__custom__:${c[0]}`);

      // Try to resume today's unfinished path
      const since = new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString();
      const { data: rows } = await supabase
        .from("user_tool_entries")
        .select("id, entry_data, created_at")
        .eq("user_id", user.id)
        .eq("tool_type", "focus_path")
        .gte("created_at", since)
        .order("created_at", { ascending: false })
        .limit(1);
      const row = rows?.[0];
      const ed = (row?.entry_data ?? {}) as Record<string, unknown>;
      const resume = ed && (ed as any).plan && !(ed as any).resolved_at && !(ed as any).escalated_at;
      if (!cancelled && resume && row) {
        setEntryId(row.id as string);
        setTopItem(((ed as any).top_item as string) ?? null);
        setIntensity(((ed as any).intensity as number) ?? 5);
        setNeedType(((ed as any).need_type as NeedType) ?? "make_sense");
        setPlan((ed as any).plan as PathPlan);
        setCompleted(((ed as any).completed as string[]) ?? []);
        setAttempts(((ed as any).attempts as number) ?? 0);
        setEscalated(Boolean((ed as any).escalated_at));
        setStep(3);
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  // Auto-advance acknowledgement step
  useEffect(() => {
    if (step !== 0 || loading) return;
    if (plan) return; // resumed. skip acknowledge
    const t = window.setTimeout(() => setStep(1), 1800);
    return () => window.clearTimeout(t);
  }, [step, loading]);

  const candidates = useMemo(() => {
    const arr = [
      ...selectedItems.map((id) => ({ id, label: allItemLabels.get(id) ?? id, custom: false })),
      ...customs.map((c) => ({ id: `__custom__:${c}`, label: c, custom: true })),
    ];
    return arr.slice(0, 8);
  }, [selectedItems, customs, allItemLabels]);

  const topLabel = useMemo(() => {
    if (!topItem || topItem === "__skip__") return t("dashboard:supportPath.whatYoureCarrying");
    if (topItem.startsWith("__custom__:")) return topItem.slice("__custom__:".length);
    return allItemLabels.get(topItem) ?? topItem;
  }, [topItem, allItemLabels, t]);

  const startBuild = async () => {
    if (!needType) return;
    setBuilding(true);
    setStep(3);
    try {
      const { data, error } = await supabase.functions.invoke("build-support-path", {
        body: {
          topItem: topItem.startsWith("__custom__:") ? "custom" : topItem,
          topItemLabel: topLabel,
          intensity,
          needType,
          allSelected: selectedItems,
        },
      });
      if (error) throw error;
      const p = data as PathPlan;
      setPlan(p);

      // Persist and keep the row id so we can update progress
      try {
        const entryRow = {
          user_id: user!.id,
          tool_type: "focus_path",
          entry_data: {
            top_item: topItem,
            top_item_label: topLabel,
            intensity,
            need_type: needType,
            plan: p,
            completed: [],
            attempts: 0,
          },
        } as never;
        const { data: inserted } = await supabase
          .from("user_tool_entries")
          .insert(entryRow)
          .select("id")
          .single();
        if (inserted?.id) setEntryId(inserted.id as string);
        setCompleted([]);
        setAttempts(0);
        setActiveIdx(0);
        setFeelCheckFor(null);
        setEscalated(false);
      } catch (e) {
        console.warn("focus_path persist failed", e);
      }
    } catch (e) {
      console.error(e);
      toast({
        title: t("dashboard:supportPath.toasts.buildFailedTitle"),
        description: t("dashboard:supportPath.toasts.buildFailedDescription"),
        variant: "destructive",
      });
      // Show a minimal fallback so we never dead-end
      setPlan({
        acknowledgement: t("dashboard:supportPath.fallbackPlan.acknowledgement"),
        insight: t("dashboard:supportPath.fallbackPlan.insight"),
        reset: {
          toolId: "ground",
          route: "/moments/ground",
          title: t("dashboard:supportPath.fallbackPlan.resetTitle"),
          why: t("dashboard:supportPath.fallbackPlan.resetWhy"),
        },
        journalPrompt: t("dashboard:supportPath.fallbackPlan.journalPrompt"),
        circleTag: null,
        gentleNextStep: t("dashboard:supportPath.fallbackPlan.gentleNextStep"),
      });
    } finally {
      setBuilding(false);
    }
  };

  // Empty state → bounce to FocusAreas
  if (!loading && candidates.length === 0) {
    return (
      <SoftTransition className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
        <p className="font-display italic text-foreground/80 mb-6 max-w-sm">{t("dashboard:supportPath.emptyState.message")}</p>
        <Button onClick={() => navigate("/profile/focus-areas")}>{t("dashboard:supportPath.emptyState.openFocusAreas")}</Button>
      </SoftTransition>
    );
  }

  return (
    <SoftTransition className="min-h-screen bg-background pb-32">
      <div className="max-w-2xl mx-auto px-5 pt-5">
        <button
          type="button"
          onClick={() => (step === 0 ? navigate("/dashboard") : setStep(((step - 1) as 0 | 1 | 2 | 3)))}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> {t("dashboard:supportPath.back")}
        </button>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-12">
            <Loader2 className="h-4 w-4 animate-spin" /> {t("dashboard:supportPath.loading")}
          </div>
        ) : step === 0 ? (
          <Acknowledge />
        ) : step === 1 ? (
          <StepLoudest
            candidates={candidates}
            value={topItem}
            onChange={setTopItem}
            onNext={() => setStep(2)}
            onSkip={() => {
              if (!topItem) setTopItem(candidates[0]?.id ?? "__skip__");
              setStep(2);
            }}
          />
        ) : step === 2 ? (
          <StepIntensityNeed
            intensity={intensity}
            setIntensity={setIntensity}
            needType={needType}
            setNeedType={setNeedType}
            onNext={startBuild}
            disabled={!needType}
          />
        ) : (
          <StepPath
            plan={plan}
            building={building}
            topLabel={topLabel}
            intensity={intensity}
            completed={completed}
            attempts={attempts}
            activeIdx={activeIdx}
            feelCheckFor={feelCheckFor}
            escalated={escalated}
            onCompleteStep={async (stepId, route) => {
              const next = Array.from(new Set([...completed, stepId]));
              setCompleted(next);
              setFeelCheckFor(activeIdx);
              if (entryId) {
                await supabase
                  .from("user_tool_entries")
                  .update({ entry_data: { ...(await loadEntry(entryId)), completed: next } } as never)
                  .eq("id", entryId);
              }
              if (route) navigate(route);
            }}
            onFeelResult={async (result) => {
              if (result === "better") {
                if (entryId) {
                  const cur = await loadEntry(entryId);
                  await supabase
                    .from("user_tool_entries")
                    .update({ entry_data: { ...cur, resolved_at: new Date().toISOString() } } as never)
                    .eq("id", entryId);
                }
                toast({
                  title: t("dashboard:supportPath.toasts.gladShiftedTitle"),
                  description: t("dashboard:supportPath.toasts.gladShiftedDescription"),
                });
                navigate("/dashboard");
                return;
              }
              const nextAttempts = attempts + 1;
              setAttempts(nextAttempts);
              setFeelCheckFor(null);
              if (nextAttempts >= 3) {
                setEscalated(true);
                if (entryId) {
                  const cur = await loadEntry(entryId);
                  await supabase
                    .from("user_tool_entries")
                    .update({ entry_data: { ...cur, attempts: nextAttempts, escalated_at: new Date().toISOString() } } as never)
                    .eq("id", entryId);
                }
              } else {
                setActiveIdx(activeIdx + 1);
                if (entryId) {
                  const cur = await loadEntry(entryId);
                  await supabase
                    .from("user_tool_entries")
                    .update({ entry_data: { ...cur, attempts: nextAttempts } } as never)
                    .eq("id", entryId);
                }
              }
            }}
            onOpen={(route) => navigate(route)}
            onSaveAndExit={() => {
              toast({
                title: t("dashboard:supportPath.toasts.savedTitle"),
                description: t("dashboard:supportPath.toasts.savedDescription"),
              });
              navigate("/dashboard");
            }}
            onTalkToThera={() =>
              navigate(
                `/thera?seed=${encodeURIComponent(t("dashboard:supportPath.theraSeedMessage", { label: topLabel }))}`,
              )
            }
          />
        )}
      </div>
    </SoftTransition>
  );
}

/* ============ Step components ============ */

function Acknowledge() {
  const { t } = useTranslation();
  const messages = t("dashboard:supportPath.acknowledge.messages", { returnObjects: true }) as string[];
  const pick = useMemo(() => messages[Math.floor(Math.random() * messages.length)], [messages]);
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
        <Sparkles className="h-5 w-5 text-primary" />
      </div>
      <h1 className="font-display italic text-2xl md:text-3xl text-foreground leading-snug max-w-md">{pick}</h1>
      <p className="text-sm text-muted-foreground mt-3">{t("dashboard:supportPath.acknowledge.oneMoment")}</p>
    </div>
  );
}

function StepLoudest({
  candidates, value, onChange, onNext, onSkip,
}: {
  candidates: { id: string; label: string; custom: boolean }[];
  value: string | null;
  onChange: (id: string) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div>
      <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">{t("dashboard:supportPath.stepLoudest.heading")}</h1>
      <p className="text-sm text-muted-foreground mb-6">{t("dashboard:supportPath.stepLoudest.subheading")}</p>
      <div className="space-y-2">
        {candidates.map((c) => {
          const active = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onChange(c.id)}
              className={cn(
                "w-full text-left p-4 rounded-xl border transition-all active:scale-[0.99]",
                active ? "border-primary bg-primary/8" : "border-border hover:border-primary/40",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className={cn("text-sm leading-snug", active ? "text-primary font-medium" : "text-foreground")}>
                  {c.label}
                </span>
                {active && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
      <div className="fixed bottom-0 inset-x-0 bg-background/95 backdrop-blur border-t border-border/60 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <button onClick={onSkip} className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
            {t("dashboard:supportPath.stepLoudest.skip")}
          </button>
          <Button onClick={onNext} disabled={!value} size="lg" className="min-w-[140px]">
            {t("dashboard:supportPath.continue")} <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function StepIntensityNeed({
  intensity, setIntensity, needType, setNeedType, onNext, disabled,
}: {
  intensity: number;
  setIntensity: (n: number) => void;
  needType: NeedType | null;
  setNeedType: (n: NeedType) => void;
  onNext: () => void;
  disabled: boolean;
}) {
  const { t } = useTranslation();
  const needs: { id: NeedType; label: string; sub: string }[] = [
    { id: "calm_body", label: t("dashboard:supportPath.stepIntensityNeed.needs.calmBody.label"), sub: t("dashboard:supportPath.stepIntensityNeed.needs.calmBody.sub") },
    { id: "make_sense", label: t("dashboard:supportPath.stepIntensityNeed.needs.makeSense.label"), sub: t("dashboard:supportPath.stepIntensityNeed.needs.makeSense.sub") },
    { id: "be_heard", label: t("dashboard:supportPath.stepIntensityNeed.needs.beHeard.label"), sub: t("dashboard:supportPath.stepIntensityNeed.needs.beHeard.sub") },
  ];
  return (
    <div>
      <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">{t("dashboard:supportPath.stepIntensityNeed.heading")}</h1>
      <p className="text-sm text-muted-foreground mb-6">{t("dashboard:supportPath.stepIntensityNeed.subheading")}</p>

      <div className="rounded-xl border border-border bg-card p-5 mb-6">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
          <span>{t("dashboard:supportPath.stepIntensityNeed.justNoticing")}</span>
          <span className="font-display italic text-base text-primary">{intensity}/10</span>
          <span>{t("dashboard:supportPath.stepIntensityNeed.cantCarryIt")}</span>
        </div>
        <Slider value={[intensity]} min={1} max={10} step={1} onValueChange={(v) => setIntensity(v[0] ?? 5)} />
      </div>

      <h2 className="font-display italic text-lg text-foreground mb-3">{t("dashboard:supportPath.stepIntensityNeed.whatWouldHelp")}</h2>
      <div className="space-y-2 mb-2">
        {needs.map((n) => {
          const active = needType === n.id;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => setNeedType(n.id)}
              className={cn(
                "w-full text-left p-4 rounded-xl border transition-all active:scale-[0.99]",
                active ? "border-primary bg-primary/8" : "border-border hover:border-primary/40",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className={cn("text-sm font-medium", active ? "text-primary" : "text-foreground")}>{n.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{n.sub}</div>
                </div>
                {active && (
                  <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-background/95 backdrop-blur border-t border-border/60 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-2xl mx-auto flex items-center justify-end gap-3">
          <Button onClick={onNext} disabled={disabled} size="lg" className="min-w-[180px]">
            {t("dashboard:supportPath.stepIntensityNeed.buildMyPath")} <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}

type StepDef = {
  id: string;
  eyebrow: string;
  title: string;
  body?: string;
  cta: string;
  icon: React.ReactNode;
  route?: string;
  thera?: boolean;
};

async function loadEntry(id: string): Promise<Record<string, unknown>> {
  const { data } = await supabase
    .from("user_tool_entries")
    .select("entry_data")
    .eq("id", id)
    .maybeSingle();
  return ((data?.entry_data as Record<string, unknown>) ?? {});
}

function StepPath({
  plan, building, topLabel, intensity,
  completed, attempts, activeIdx, feelCheckFor, escalated,
  onCompleteStep, onFeelResult,
  onOpen, onSaveAndExit, onTalkToThera,
}: {
  plan: PathPlan | null;
  building: boolean;
  topLabel: string;
  intensity: number;
  completed: string[];
  attempts: number;
  activeIdx: number;
  feelCheckFor: number | null;
  escalated: boolean;
  onCompleteStep: (stepId: string, route?: string) => void;
  onFeelResult: (result: "better" | "same" | "worse") => void;
  onOpen: (route: string) => void;
  onSaveAndExit: () => void;
  onTalkToThera: () => void;
}) {
  const { t } = useTranslation();
  if (building || !plan) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
        <Loader2 className="h-5 w-5 animate-spin text-primary mb-4" />
        <p className="font-display italic text-foreground/80">{t("dashboard:supportPath.stepPath.building")}</p>
      </div>
    );
  }
  const highIntensity = intensity >= 8;

  const steps: StepDef[] = [
    {
      id: "reset",
      eyebrow: t("dashboard:supportPath.stepPath.resetEyebrow"),
      title: plan.reset.title,
      body: plan.reset.why,
      cta: t("dashboard:supportPath.stepPath.start"),
      icon: <NotebookPen className="h-4 w-4" />,
      route: plan.reset.route,
    },
    {
      id: "journal",
      eyebrow: t("dashboard:supportPath.stepPath.journalEyebrow"),
      title: plan.journalPrompt,
      cta: t("dashboard:supportPath.stepPath.write"),
      icon: <NotebookPen className="h-4 w-4" />,
      route: `/journal/new?prompt=${encodeURIComponent(plan.journalPrompt)}`,
    },
    ...(plan.circleTag
      ? [{
          id: "circle",
          eyebrow: t("dashboard:supportPath.stepPath.circleEyebrow"),
          title: t("dashboard:supportPath.stepPath.circleTitle"),
          body: t("dashboard:supportPath.stepPath.circleBody"),
          cta: t("dashboard:supportPath.stepPath.findACircle"),
          icon: <Users className="h-4 w-4" />,
          route: "/circles",
        } as StepDef]
      : []),
    {
      id: "thera",
      eyebrow: t("dashboard:supportPath.stepPath.theraEyebrow"),
      title: t("dashboard:supportPath.stepPath.theraTitle"),
      body: t("dashboard:supportPath.stepPath.theraBody"),
      cta: t("dashboard:supportPath.stepPath.openThera"),
      icon: <MessageCircle className="h-4 w-4" />,
      thera: true,
    },
  ];

  const active = steps[Math.min(activeIdx, steps.length - 1)];
  const totalAttempts = Math.min(attempts, 3);

  return (
    <div>
      {highIntensity && (
        <button
          type="button"
          onClick={() => onOpen("/get-help")}
          className="w-full mb-4 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-left text-sm text-destructive hover:bg-destructive/10"
        >
          {t("dashboard:supportPath.stepPath.unsafeNotice")}
        </button>
      )}

      <p className="font-display italic text-foreground/80 leading-relaxed mb-2">{plan.acknowledgement}</p>
      <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">{t("dashboard:supportPath.stepPath.heading")}</h1>
      <p className="text-sm text-muted-foreground mb-6">
        {t("dashboard:supportPath.stepPath.youChose", { label: topLabel })}
      </p>

      <PathCard
        icon={<Sparkles className="h-4 w-4" />}
        eyebrow={t("dashboard:supportPath.stepPath.insight")}
        title={plan.insight}
      />

      {/* Progress dots */}
      <div className="flex items-center gap-1.5 mb-4 mt-1">
        {steps.map((s, i) => (
          <span
            key={s.id}
            className={cn(
              "h-1.5 rounded-full transition-all",
              i === activeIdx ? "w-6 bg-primary" : completed.includes(s.id) ? "w-3 bg-primary/50" : "w-3 bg-muted",
            )}
          />
        ))}
        <span className="ml-auto text-[11px] uppercase tracking-wide text-muted-foreground">
          {t("dashboard:supportPath.stepPath.attemptCount", { count: totalAttempts })}
        </span>
      </div>

      {/* Escalation block. replaces the next step after 3 unresolved attempts */}
      {escalated ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/[0.04] p-5 mb-3">
          <p className="font-display italic text-foreground/90 leading-relaxed mb-2">
            {t("dashboard:supportPath.escalation.heavy")}
          </p>
          <p className="text-sm text-muted-foreground mb-4">
            {t("dashboard:supportPath.escalation.reachOut")}
          </p>
          <div className="space-y-2">
            <Button onClick={() => onOpen("/my-therapist")} className="w-full" variant="outline">
              {t("dashboard:supportPath.escalation.talkToTherapist")}
            </Button>
            <Button onClick={() => onOpen("/find-support")} className="w-full" variant="outline">
              {t("dashboard:supportPath.escalation.findSupport")}
            </Button>
            <Button onClick={() => onOpen("/get-help")} className="w-full" variant="destructive">
              {t("dashboard:supportPath.escalation.getCrisisHelp")}
            </Button>
          </div>
          <div className="mt-4">
            <CrisisSupportLink />
          </div>
        </div>
      ) : feelCheckFor !== null ? (
        <div className="rounded-2xl border border-primary/30 bg-primary/[0.04] p-5 mb-3">
          <p className="font-display italic text-foreground/90 leading-snug mb-3">{t("dashboard:supportPath.feelCheck.heading")}</p>
          <p className="text-xs text-muted-foreground mb-4">{t("dashboard:supportPath.feelCheck.subheading")}</p>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" onClick={() => onFeelResult("better")}>{t("dashboard:supportPath.feelCheck.better")}</Button>
            <Button variant="outline" size="sm" onClick={() => onFeelResult("same")}>{t("dashboard:supportPath.feelCheck.same")}</Button>
            <Button variant="outline" size="sm" onClick={() => onFeelResult("worse")}>{t("dashboard:supportPath.feelCheck.worse")}</Button>
          </div>
        </div>
      ) : (
        <PathCard
          icon={active.icon}
          eyebrow={active.eyebrow}
          title={active.title}
          body={active.body}
          cta={active.cta}
          accent
          onClick={() => {
            if (active.thera) {
              onCompleteStep(active.id);
              onTalkToThera();
            } else {
              onCompleteStep(active.id, active.route);
            }
          }}
        />
      )}

      {!escalated && feelCheckFor === null && activeIdx > 0 && (
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {t("dashboard:supportPath.stepPath.triedSoFar", { count: completed.length })}
        </p>
      )}

      <p className="text-sm text-muted-foreground mt-6 text-center italic">{plan.gentleNextStep}</p>

      <div className="fixed bottom-0 inset-x-0 bg-background/95 backdrop-blur border-t border-border/60 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <button onClick={onSaveAndExit} className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
            {t("dashboard:supportPath.stepPath.saveForLater")}
          </button>
          {!escalated && feelCheckFor === null && (
            <Button onClick={() => {
              if (active.thera) { onCompleteStep(active.id); onTalkToThera(); }
              else if (active.route) onCompleteStep(active.id, active.route);
            }} size="lg">
              {active.cta}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function PathCard({
  icon, eyebrow, title, body, cta, onClick, accent,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  body?: string;
  cta?: string;
  onClick?: () => void;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-card p-4 mb-3 transition-colors",
        accent ? "border-primary/40 bg-primary/[0.04]" : "border-border",
      )}
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
        <span className={cn("inline-flex items-center justify-center w-5 h-5 rounded-full", accent ? "bg-primary/15 text-primary" : "bg-muted text-foreground/70")}>
          {icon}
        </span>
        <span className="uppercase tracking-wide">{eyebrow}</span>
      </div>
      <p className="font-display italic text-foreground leading-snug">{title}</p>
      {body && <p className="text-sm text-muted-foreground mt-1.5">{body}</p>}
      {cta && onClick && (
        <div className="mt-3">
          <Button onClick={onClick} variant={accent ? "default" : "outline"} size="sm">
            {cta} <ArrowRight className="h-3.5 w-3.5 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}

