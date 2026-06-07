import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, AlertTriangle, BookOpen, Wind, Pencil, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { CRISIS_KEYWORDS } from '@/lib/riskDetection';
import { resolveHeavinessPrompt, HELPED_PROMPT, OPEN_PROMPT, type AdaptivePromptContext } from '@/lib/checkin/adaptivePrompts';
import type { LifeExperienceGroup, UserLifeExperience } from '@/lib/lifeExperiences';
import { PostCheckinSuggestion } from '@/components/checkin/PostCheckinSuggestion';
import { TheralinkLogo } from '@/components/TheralinkLogo';

interface PathPlan {
  acknowledgement: string;
  insight: string;
  reset: { toolId: string; route: string; title: string; why: string };
  journalPrompt: string;
  circleTag: string | null;
  gentleNextStep: string;
}


const MOOD_WORDS = ['Heavy', 'Low', 'Tender', 'Mixed', 'Okay', 'Steady', 'Light'];
const MAX_FREE = 2000;
const MAX_PROMPT = 1000;
const MAX_HELPED = 500;

function detectRisk(text: string): string[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.filter((k) => lower.includes(k));
}

function gradientToMood(value: number): number {
  // 0..1 -> 1..10
  return Math.max(1, Math.min(10, Math.round(value * 9 + 1)));
}
function moodWordFor(value: number): string {
  const idx = Math.min(MOOD_WORDS.length - 1, Math.floor(value * MOOD_WORDS.length));
  return MOOD_WORDS[idx];
}

type Step = 'pick' | 'open' | 'mood' | 'heaviness' | 'helped' | 'intensity' | 'need' | 'tailored' | 'quick' | 'done';
type Mode = 'guided' | 'dump' | 'quick';
type NeedType = 'calm_body' | 'make_sense' | 'be_heard';

export default function CheckIn() {
  usePageMeta(PAGE_META.checkIn);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('guided');
  const [step, setStep] = useState<Step>('pick');

  const [freeText, setFreeText] = useState('');
  const [moodSet, setMoodSet] = useState(false);
  const [moodGradient, setMoodGradient] = useState(0.5);
  const [promptResponse, setPromptResponse] = useState('');
  const [helpedResponse, setHelpedResponse] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [needType, setNeedType] = useState<NeedType | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [crisisTerms, setCrisisTerms] = useState<string[]>([]);

  // Tailored next-step plan
  const [plan, setPlan] = useState<PathPlan | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState(false);
  const [planSlow, setPlanSlow] = useState(false);

  const [ctxLoaded, setCtxLoaded] = useState(false);
  const [ctx, setCtx] = useState<AdaptivePromptContext>({
    hour: new Date().getHours(),
    hoursToNextSession: null,
    daysSinceLastCheckIn: null,
    moodTrend: null,
    groups: [],
    experienceKeys: [],
  });
  const [weekStreak, setWeekStreak] = useState(0);
  const openRef = useRef<HTMLTextAreaElement>(null);

  // Load context for adaptive prompts
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const [{ data: profile }, { data: recent }, { data: tcRows }] = await Promise.all([
        supabase.from('profiles').select('life_experiences').eq('id', user.id).maybeSingle(),
        supabase
          .from('check_ins')
          .select('id, mood_int, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(14),
        supabase
          .from('therapist_clients')
          .select('id')
          .eq('client_user_id', user.id)
          .eq('status', 'active'),
      ]);

      let nextSession: { scheduled_for: string } | null = null;
      const tcIds = (tcRows || []).map((r: any) => r.id);
      if (tcIds.length > 0) {
        const { data } = await supabase
          .from('therapist_client_video_sessions')
          .select('scheduled_for')
          .in('therapist_client_id', tcIds)
          .eq('status', 'scheduled')
          .gt('scheduled_for', new Date().toISOString())
          .order('scheduled_for', { ascending: true })
          .limit(1)
          .maybeSingle();
        nextSession = (data as any) ?? null;
      }
      if (cancelled) return;

      const lifeExpList: UserLifeExperience[] = Array.isArray(profile?.life_experiences)
        ? ((profile?.life_experiences as unknown as UserLifeExperience[]) || [])
        : [];
      const groups: LifeExperienceGroup[] = lifeExpList.map((e) => e.group);
      const experienceKeys: string[] = lifeExpList.flatMap((e) => e.items || []);

      // Days since last check-in
      let daysSinceLastCheckIn: number | null = null;
      if (recent && recent.length > 0) {
        const ms = Date.now() - new Date(recent[0].created_at as string).getTime();
        daysSinceLastCheckIn = Math.floor(ms / (1000 * 60 * 60 * 24));
      }

      // Mood trend over 7 days vs prior 7
      let moodTrend: AdaptivePromptContext['moodTrend'] = null;
      if (recent && recent.length >= 4) {
        const half = Math.floor(recent.length / 2);
        const newer = recent.slice(0, half).map((r: any) => r.mood_int).filter(Boolean);
        const older = recent.slice(half).map((r: any) => r.mood_int).filter(Boolean);
        const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
        const delta = avg(newer) - avg(older);
        if (delta <= -0.8) moodTrend = 'worsening';
        else if (delta >= 0.8) moodTrend = 'improving';
        else moodTrend = 'flat';
      }

      // Hours to next session
      let hoursToNextSession: number | null = null;
      if (nextSession?.scheduled_for) {
        hoursToNextSession = (new Date(nextSession.scheduled_for).getTime() - Date.now()) / (1000 * 60 * 60);
      }

      // Weekly streak count
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const inWeek = (recent || []).filter((r: any) => new Date(r.created_at).getTime() > weekAgo).length;

      setCtx({ hour: new Date().getHours(), hoursToNextSession, daysSinceLastCheckIn, moodTrend, groups, experienceKeys });
      setWeekStreak(inWeek);
      setCtxLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [user]);

  // Autofocus open textarea
  useEffect(() => {
    if (step === 'open' && openRef.current) openRef.current.focus();
  }, [step]);

  // Build the tailored support path when we enter the tailored step
  const planRequestedRef = useRef(false);
  useEffect(() => {
    if (step !== 'tailored' || plan || planLoading) return;
    if (planRequestedRef.current) return;
    planRequestedRef.current = true;
    let cancelled = false;
    const slowTimer = setTimeout(() => { if (!cancelled) setPlanSlow(true); }, 5000);
    const timeoutTimer = setTimeout(() => {
      if (!cancelled) {
        setPlanError(true);
        setPlanLoading(false);
      }
    }, 10000);
    (async () => {
      setPlanLoading(true);
      setPlanError(false);
      setPlanSlow(false);
      try {
        const sourceText = (promptResponse || freeText || helpedResponse || '').trim();
        const firstWord = sourceText.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z_]/g, '') || 'general';
        const topItem = needType ? firstWord : 'general';
        const topItemLabel = sourceText.slice(0, 120) || `Intensity ${intensity}/10`;
        const { data, error } = await supabase.functions.invoke('build-support-path', {
          body: {
            topItem,
            topItemLabel,
            intensity,
            needType: needType ?? 'make_sense',
            allSelected: needType ? [needType] : [],
          },
        });
        if (cancelled) return;
        if (error || !data || (data as any).error) {
          setPlanError(true);
        } else {
          setPlan(data as PathPlan);
        }
      } catch (e) {
        if (!cancelled) setPlanError(true);
      } finally {
        if (!cancelled) setPlanLoading(false);
        clearTimeout(slowTimer);
        clearTimeout(timeoutTimer);
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(slowTimer);
      clearTimeout(timeoutTimer);
    };
  }, [step, plan, planLoading, promptResponse, freeText, helpedResponse, needType, intensity]);

  const heavinessPrompt = useMemo(() => resolveHeavinessPrompt(ctx), [ctx]);

  const scanForRisk = (): string[] => {
    return Array.from(new Set([
      ...detectRisk(freeText),
      ...detectRisk(promptResponse),
      ...detectRisk(helpedResponse),
    ]));
  };

  const completeAndSave = async (opts?: { goToTailored?: boolean }) => {
    if (!user) return;
    const terms = scanForRisk();
    if (terms.length > 0) {
      setCrisisTerms(terms);
      setShowCrisis(true);
      // Save flag but still save the check-in (so therapist can see context)
    }
    await saveCheckIn(terms, opts?.goToTailored ?? false);
  };

  const saveCheckIn = async (riskTerms: string[], goToTailored: boolean) => {
    if (!user || submitting) return;
    setSubmitting(true);
    try {
      const mood_int = mode === 'guided' && moodSet ? gradientToMood(moodGradient) : 5;
      const stress_int = mode === 'guided' ? intensity : 5;
      const payload = {
        user_id: user.id,
        mode,
        mood_int,
        stress_int,
        free_text: freeText.trim().slice(0, MAX_FREE) || null,
        prompt_id: mode === 'guided' ? heavinessPrompt.id : null,
        prompt_response: mode === 'guided' && promptResponse.trim()
          ? promptResponse.trim().slice(0, MAX_PROMPT)
          : null,
        helped_response: mode === 'guided' && helpedResponse.trim()
          ? helpedResponse.trim().slice(0, MAX_HELPED)
          : null,
        // legacy compat
        reflection_text: (freeText || promptResponse || helpedResponse).slice(0, 500) || null,
        feeling_tags: needType ? [needType] : [],
        is_shared_with_therapist: true,
      };
      const { data: inserted, error } = await supabase
        .from('check_ins')
        .insert(payload as any)
        .select('id')
        .single();
      if (error) throw error;

      if (riskTerms.length > 0) {
        await supabase.from('risk_flags').insert({
          user_id: user.id,
          reason: 'Crisis language in check-in: ' + riskTerms.join(', '),
          resolved: false,
          checkin_id: inserted?.id ?? null,
        } as any);
      }

      setStep(goToTailored ? 'tailored' : 'done');
    } catch (err: any) {
      console.error('check-in save failed', err);
      toast({
        title: "We couldn't save that just now.",
        description: 'Please try again in a moment.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return null;

  const STEP_ORDER: Step[] = ['pick', 'open', 'mood', 'heaviness', 'helped', 'intensity', 'need', 'tailored'];
  const goBack = () => {
    const i = STEP_ORDER.indexOf(step);
    if (i <= 0) {
      navigate('/dashboard');
    } else {
      // Reset plan state when leaving tailored
      if (step === 'tailored') {
        planRequestedRef.current = false;
        setPlan(null);
        setPlanLoading(false);
        setPlanError(false);
      }
      setStep(STEP_ORDER[i - 1]);
    }
  };

  // ── DUMP MODE ────────────────────────────────────────────────────────────
  if (mode === 'dump' && step !== 'done') {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="container max-w-2xl mx-auto px-4 pt-6 pb-32 flex flex-col flex-1">
          <button
            onClick={() => { setMode('guided'); setStep('open'); }}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <Textarea
            autoFocus
            value={freeText}
            onChange={(e) => setFreeText(e.target.value.slice(0, MAX_FREE))}
            placeholder=""
            className="flex-1 min-h-[60vh] resize-none border-0 focus-visible:ring-0 text-base leading-relaxed bg-transparent"
          />
          {freeText.trim().length > 0 && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="mt-4 flex items-center justify-between"
            >
              <span className="text-xs text-muted-foreground">{freeText.length}/{MAX_FREE}</span>
              <Button onClick={() => completeAndSave()} disabled={submitting}>
                {submitting ? 'Saving…' : 'I\'m done'} <Check className="h-4 w-4 ml-1" />
              </Button>
            </motion.div>
          )}
        </div>
        {renderCrisisModal()}
      </div>
    );
  }

  // ── DONE ─────────────────────────────────────────────────────────────────
  if (step === 'done') {
    const next = Math.max(weekStreak + 1, 1);
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="max-w-md text-center space-y-6"
        >
          <div className="w-14 h-14 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
            <Check className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-medium text-foreground">Saved.</h1>
          <p className="text-sm text-muted-foreground">
            You've checked in {next} {next === 1 ? 'time' : 'times'} this week. That's enough.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <Button onClick={() => navigate('/dashboard')}>Back to dashboard</Button>
            <Button variant="ghost" onClick={() => navigate('/journal')}>
              Open journal
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── PICK ─────────────────────────────────────────────────────────────────
  if (step === 'pick') {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-lg mx-auto px-4 pt-6 pb-32">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>
          <h1 className="text-2xl md:text-3xl font-medium text-foreground mb-2">How do you want to check in?</h1>
          <p className="text-sm text-muted-foreground mb-8">Pick whichever fits the moment.</p>
          <div className="space-y-3">
            <button
              onClick={() => { setMode('quick'); setStep('quick'); }}
              className="w-full text-left p-5 rounded-xl border border-card-border bg-card hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="font-medium text-foreground mb-1">Quick check-in</div>
              <div className="text-sm text-muted-foreground">Just place your mood. Ten seconds.</div>
            </button>
            <button
              onClick={() => { setMode('guided'); setStep('open'); }}
              className="w-full text-left p-5 rounded-xl border border-card-border bg-card hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="font-medium text-foreground mb-1">Full check-in</div>
              <div className="text-sm text-muted-foreground">A few gentle prompts. Two to three minutes.</div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── QUICK ────────────────────────────────────────────────────────────────
  if (step === 'quick') {
    return (
      <div className="min-h-screen bg-background">
        <div className="container max-w-lg mx-auto px-4 pt-6 pb-32">
          <button
            onClick={() => setStep('pick')}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <h1 className="text-2xl md:text-3xl font-medium text-foreground mb-8">Where are you right now?</h1>
          <MoodGradient
            value={moodGradient}
            touched={moodSet}
            onChange={(v) => { setMoodGradient(v); setMoodSet(true); }}
          />
          <Button
            onClick={() => completeAndSave()}
            disabled={submitting || !moodSet}
            className="w-full mt-10"
          >
            {submitting ? 'Saving…' : 'Save'} <Check className="h-4 w-4 ml-1" />
          </Button>
        </div>
        {renderCrisisModal()}
      </div>
    );
  }

  // ── GUIDED ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-lg mx-auto px-4 pt-6 pb-32">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={goBack}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {step === 'open' && (
            <button
              onClick={() => setMode('dump')}
              className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
            >
              I just need to put this down →
            </button>
          )}
        </div>

        <AnimatePresence mode="wait">
          {step === 'open' && (
            <motion.div
              key="open"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <h1 className="text-2xl md:text-3xl font-medium text-foreground leading-snug">
                {OPEN_PROMPT}
              </h1>
              <Textarea
                ref={openRef}
                value={freeText}
                onChange={(e) => setFreeText(e.target.value.slice(0, MAX_FREE))}
                placeholder=""
                rows={5}
                className="resize-none text-base leading-relaxed"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {freeText.length > 0 ? `${freeText.length}/${MAX_FREE}` : 'A word, a sentence, a paragraph — anything.'}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => completeAndSave()}
                  disabled={submitting || freeText.trim().length === 0}
                  className="flex-1"
                >
                  I'm done
                </Button>
                <Button onClick={() => setStep('mood')} className="flex-1">
                  Continue <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'mood' && (
            <motion.div
              key="mood"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-8"
            >
              <h2 className="text-xl font-medium text-foreground">And where would you place it?</h2>
              <MoodGradient
                value={moodGradient}
                touched={moodSet}
                onChange={(v) => { setMoodGradient(v); setMoodSet(true); }}
              />
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => completeAndSave()} disabled={submitting} className="flex-1">
                  I'm done
                </Button>
                <Button onClick={() => setStep('heaviness')} className="flex-1">
                  Continue <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'heaviness' && (
            <motion.div
              key="heaviness"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-medium text-foreground">{heavinessPrompt.question}</h2>
              <Textarea
                value={promptResponse}
                onChange={(e) => setPromptResponse(e.target.value.slice(0, MAX_PROMPT))}
                rows={4}
                placeholder=""
                className="resize-none text-base leading-relaxed"
                autoFocus
              />
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => completeAndSave()} disabled={submitting} className="flex-1">
                  I'm done
                </Button>
                <Button onClick={() => setStep('helped')} className="flex-1">
                  Continue <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'helped' && (
            <motion.div
              key="helped"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-medium text-foreground">{HELPED_PROMPT}</h2>
              <Textarea
                value={helpedResponse}
                onChange={(e) => setHelpedResponse(e.target.value.slice(0, MAX_HELPED))}
                rows={4}
                placeholder=""
                className="resize-none text-base leading-relaxed"
                autoFocus
              />
              <Button onClick={() => setStep('intensity')} disabled={submitting} className="w-full">
                Continue <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </motion.div>
          )}

          {step === 'intensity' && (
            <motion.div
              key="intensity"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-medium text-foreground">How loud is it right now?</h2>
              <p className="text-sm text-muted-foreground">A quiet hum or taking over the room?</p>
              <div className="space-y-3">
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary bg-muted"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Barely there</span>
                  <span className="text-primary font-semibold text-base">{intensity}/10</span>
                  <span>All-consuming</span>
                </div>
              </div>
              <Button onClick={() => setStep('need')} className="w-full">
                Continue <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </motion.div>
          )}

          {step === 'need' && (
            <motion.div
              key="need"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              <h2 className="text-xl font-medium text-foreground">What would help most right now?</h2>
              <div className="grid gap-2.5">
                {([
                  { id: 'calm_body', label: 'Calm my body', desc: 'A short physical reset' },
                  { id: 'make_sense', label: 'Make sense of it', desc: 'Think it through with me' },
                  { id: 'be_heard', label: 'Feel heard', desc: 'Just be witnessed for a moment' },
                ] as { id: NeedType; label: string; desc: string }[]).map((opt) => {
                  const active = needType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setNeedType(opt.id)}
                      className={`text-left p-4 rounded-2xl border-[1.5px] transition-colors ${
                        active ? 'border-primary bg-primary/10' : 'border-card-border bg-card hover:border-primary/40'
                      }`}
                    >
                      <div className="font-medium text-foreground">{opt.label}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
              <Button
                onClick={() => completeAndSave({ goToTailored: true })}
                disabled={submitting || !needType}
                className="w-full"
              >
                {submitting ? 'Saving…' : 'See what might help'} <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </motion.div>
          )}

          {step === 'tailored' && (
            <motion.div
              key="tailored"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              {planLoading && (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
                  <Loader2 className="h-6 w-6 text-primary animate-spin" />
                  <p className="text-sm text-muted-foreground">Putting something together for you…</p>
                  <p className="text-xs text-muted-foreground/80">This usually takes a few seconds.</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setPlanLoading(false); setPlanError(true); }}
                    className="mt-2 text-xs text-muted-foreground"
                  >
                    Skip to suggestions
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={goBack}
                    className="text-xs text-muted-foreground"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back
                  </Button>
                </div>
              )}

              {!planLoading && planError && (
                <div className="space-y-4">
                  <h2 className="text-xl font-medium text-foreground">A few things that might help</h2>
                  <PostCheckinSuggestion
                    mood={moodSet ? gradientToMood(moodGradient) : 5}
                    stress={intensity}
                    feelingTags={needType ? [needType] : []}
                    onDismiss={() => navigate('/dashboard')}
                  />
                  {/* Always-on fallback cards based on needType so the screen is never empty */}
                  <div className="space-y-2">
                    {(needType === 'calm_body' || !needType) && (
                      <button
                        onClick={() => navigate('/moments/ground')}
                        className="w-full text-left p-4 rounded-2xl border-[1.5px] border-primary/40 bg-primary/5 hover:border-primary transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-background border border-primary/20 flex items-center justify-center shrink-0">
                            <Wind className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-foreground">Try a 2-minute grounding reset</div>
                            <div className="text-xs text-muted-foreground mt-0.5">A short body-first reset.</div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground mt-2" />
                        </div>
                      </button>
                    )}
                    {(needType === 'make_sense' || !needType) && (
                      <button
                        onClick={() => navigate('/thera')}
                        className="w-full text-left p-4 rounded-2xl border border-card-border bg-card hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
                            <BookOpen className="h-4 w-4 text-foreground/70" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-foreground">Talk it through with Thera</div>
                            <div className="text-xs text-muted-foreground mt-0.5">Bring it into a conversation.</div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground mt-2" />
                        </div>
                      </button>
                    )}
                    {(needType === 'be_heard' || !needType) && (
                      <button
                        onClick={() => navigate('/journal?compose=1')}
                        className="w-full text-left p-4 rounded-2xl border border-card-border bg-card hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
                            <Pencil className="h-4 w-4 text-foreground/70" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-foreground">Write what's loudest</div>
                            <div className="text-xs text-muted-foreground mt-0.5">Get it out of your head.</div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground mt-2" />
                        </div>
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" onClick={goBack} className="flex-1">
                      <ArrowLeft className="h-4 w-4 mr-1" /> Back
                    </Button>
                    <Button onClick={() => setStep('done')} className="flex-1">
                      I'm done <Check className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}

              {!planLoading && !planError && plan && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2">
                    <TheralinkLogo size="xs" />
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      For you, right now
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-lg font-medium text-foreground leading-snug">{plan.acknowledgement}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{plan.insight}</p>
                  </div>

                  <button
                    onClick={() => navigate(plan.reset.route)}
                    className="w-full text-left p-4 rounded-2xl border-[1.5px] border-primary/40 bg-primary/5 hover:border-primary hover:bg-primary/10 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-background/70 border border-primary/20 flex items-center justify-center shrink-0">
                        <Wind className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-primary font-medium uppercase tracking-wide mb-0.5">
                          Try this 2-minute reset
                        </div>
                        <div className="font-medium text-foreground">{plan.reset.title}</div>
                        <div className="text-xs text-muted-foreground mt-1">{plan.reset.why}</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground mt-2 shrink-0" />
                    </div>
                  </button>

                  <Link
                    to={`/journal?prompt=${encodeURIComponent(plan.journalPrompt)}`}
                    className="w-full text-left p-4 rounded-2xl border border-card-border bg-card hover:border-primary/40 transition-colors block"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
                        <Pencil className="h-4 w-4 text-foreground/70" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-0.5">
                          Journal this
                        </div>
                        <div className="font-medium text-foreground italic">"{plan.journalPrompt}"</div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground mt-2 shrink-0" />
                    </div>
                  </Link>


                  <p className="text-xs text-muted-foreground text-center pt-2">{plan.gentleNextStep}</p>

                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" onClick={() => navigate('/dashboard')} className="flex-1">
                      Back to dashboard
                    </Button>
                    <Button onClick={() => setStep('done')} className="flex-1">
                      I'm done <Check className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>




        {ctxLoaded && step === 'open' && weekStreak > 0 && (
          <p className="text-center text-xs text-muted-foreground mt-12">
            You've checked in {weekStreak} {weekStreak === 1 ? 'time' : 'times'} this week.
          </p>
        )}
      </div>

      {renderCrisisModal()}
    </div>
  );

  function renderCrisisModal() {
    return (
      <Dialog open={showCrisis} onOpenChange={setShowCrisis}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Some of what you wrote sounds heavy.
            </DialogTitle>
            <DialogDescription className="pt-3 text-foreground space-y-3">
              <p>You're not alone right now. If you're thinking about hurting yourself, please reach someone who can stay with you.</p>
              <p className="text-sm text-muted-foreground">Your check-in has been saved and your therapist will see it.</p>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 pt-2">
            <Button variant="destructive" className="w-full" asChild>
              <Link to="/get-help">Open crisis resources</Link>
            </Button>
            <Button variant="outline" className="w-full" onClick={() => setShowCrisis(false)}>
              I'm safe enough — close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
}

function MoodGradient({
  value, touched, onChange,
}: { value: number; touched: boolean; onChange: (v: number) => void }) {
  const word = moodWordFor(value);
  return (
    <div className="space-y-5">
      <div className="relative">
        <div
          className="h-2 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, hsl(220 30% 55%) 0%, hsl(200 35% 60%) 30%, hsl(160 35% 60%) 60%, hsl(140 40% 60%) 100%)',
          }}
        />
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(value * 1000)}
          onChange={(e) => onChange(Number(e.target.value) / 1000)}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-8 -mt-3"
          aria-label="Mood gradient"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-card border-2 border-foreground/60 shadow-sm pointer-events-none transition-transform"
          style={{ left: `calc(${value * 100}% - 10px)` }}
        />
      </div>
      <div className="text-center">
        <p className={`text-lg font-medium transition-opacity ${touched ? 'text-foreground opacity-100' : 'text-muted-foreground opacity-60'}`}>
          {touched ? word : 'Drag to place it'}
        </p>
      </div>
    </div>
  );
}
