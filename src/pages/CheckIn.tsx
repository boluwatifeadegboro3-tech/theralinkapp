import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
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
import { EntrySharingControl, sharingToFlags, type SharingChoice } from '@/components/shared/EntrySharingControl';
import { CrisisSupportDialog } from '@/components/shared/CrisisSupportDialog';






const MOOD_WORDS = ['Heavy', 'Low', 'Tender', 'Mixed', 'Okay', 'Steady', 'Light'];

/** Tap-only vocabulary for the quick check in. No typing required anywhere. */
const QUICK_FEELINGS = [
  'Anxious', 'Low', 'Flat', 'Angry', 'Overwhelmed', 'Restless',
  'Lonely', 'Numb', 'Tearful', 'Calm', 'Hopeful', 'Steady',
];
const QUICK_BODY = ['Tense', 'Tired', 'Heavy', 'Jittery', 'Achy', 'Settled'];
const SCALE_LABELS = ['Very low', 'Low', 'Okay', 'Good', 'Great'];
const INTENSITY_LABELS = ['Quiet', 'Murmuring', 'Busy', 'Loud', 'Deafening'];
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
  const [searchParams] = useSearchParams();
  const autostart = searchParams.get('autostart');
  // When opened from "Add more detail", we update today's entry instead of
  // creating a second one for the same day.
  const entryId = searchParams.get('entry');

  const [mode, setMode] = useState<Mode>(autostart ? 'quick' : 'guided');
  const [step, setStep] = useState<Step>(autostart ? 'quick' : 'pick');

  const [freeText, setFreeText] = useState('');
  const [moodSet, setMoodSet] = useState(false);
  const [moodGradient, setMoodGradient] = useState(0.5);
  const [promptResponse, setPromptResponse] = useState('');
  const [helpedResponse, setHelpedResponse] = useState('');
  const [intensity, setIntensity] = useState(5);
  const [sleepQuality, setSleepQuality] = useState<number | null>(null);
  const [energyLevel, setEnergyLevel] = useState<number | null>(null);
  const [needType, setNeedType] = useState<NeedType | null>(null);
  const [quickFeelings, setQuickFeelings] = useState<string[]>([]);
  const [quickBody, setQuickBody] = useState<string | null>(null);
  const [quickIntensity, setQuickIntensity] = useState<number | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [crisisTerms, setCrisisTerms] = useState<string[]>([]);
  const [sharing, setSharing] = useState<SharingChoice>('private');
  const [therapistConnected, setTherapistConnected] = useState(false);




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

  // Editing today's entry: prefill from the existing row so the person adds to
  // what they already logged rather than starting over.
  useEffect(() => {
    if (!user || !entryId) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('check_ins')
        .select('*')
        .eq('id', entryId)
        .eq('user_id', user.id)
        .maybeSingle();
      if (cancelled || !data) return;
      const row: any = data;
      if (typeof row.mood_int === 'number') {
        setMoodGradient(Math.max(0, Math.min(1, (row.mood_int - 1) / 9)));
        setMoodSet(true);
      }
      if (typeof row.stress_int === 'number') setIntensity(row.stress_int);
      if (typeof row.sleep_quality_int === 'number') setSleepQuality(row.sleep_quality_int);
      if (typeof row.energy_level_int === 'number') setEnergyLevel(row.energy_level_int);
      if (row.free_text) setFreeText(String(row.free_text));
      if (row.prompt_response) setPromptResponse(String(row.prompt_response));
      if (row.helped_response) setHelpedResponse(String(row.helped_response));
      if (Array.isArray(row.feeling_tags)) {
        setQuickFeelings(row.feeling_tags.filter((t: string) => !String(t).startsWith('body_')));
        const body = row.feeling_tags.find((t: string) => String(t).startsWith('body_'));
        if (body) setQuickBody(String(body).replace('body_', ''));
      }
    })();
    return () => { cancelled = true; };
  }, [user?.id, entryId]);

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
      if (!cancelled) setTherapistConnected(tcIds.length > 0);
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

      // Days since last check in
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
      // Save flag but still save the check in (so therapist can see context)
    }
    await saveCheckIn(terms, opts?.goToTailored ?? false);
  };

  const saveCheckIn = async (riskTerms: string[], goToTailored: boolean) => {
    if (!user || submitting) return;
    setSubmitting(true);
    try {
      const mood_int = mode !== 'dump' && moodSet ? gradientToMood(moodGradient) : 5;
      const stress_int =
        mode === 'guided'
          ? intensity
          : mode === 'quick' && quickIntensity != null
            ? Math.max(1, Math.min(10, quickIntensity * 2))
            : 5;
      const shareFlags = sharingToFlags(sharing);
      // Crisis entries always surface to the therapist regardless of the client's sharing pick,
      // so risk_flags reach them on their next review.
      const effectiveShare = riskTerms.length > 0
        ? { is_shared_with_therapist: true, session_summary_include: true }
        : shareFlags;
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
        feeling_tags:
          mode === 'quick'
            ? [
                ...quickFeelings.map((f) => f.toLowerCase()),
                ...(quickBody ? [`body_${quickBody.toLowerCase()}`] : []),
              ]
            : needType ? [needType] : [],
        is_shared_with_therapist: effectiveShare.is_shared_with_therapist,
        session_summary_include: effectiveShare.session_summary_include,
        sleep_quality_int: sleepQuality,
        energy_level_int: energyLevel,
      };

      const { data: inserted, error } = entryId
        ? await supabase
            .from('check_ins')
            .update(payload as any)
            .eq('id', entryId)
            .eq('user_id', user.id)
            .select('id')
            .single()
        : await supabase
            .from('check_ins')
            .insert(payload as any)
            .select('id')
            .single();
      if (error) throw error;

      if (riskTerms.length > 0) {
        // Display-only unless safeguarding is enabled server-side. The client
        // never writes risk flags directly and never promises therapist action.
        supabase.functions
          .invoke('record-safeguarding-signal', {
            body: { terms: riskTerms, checkin_id: inserted?.id ?? null },
          })
          .catch(() => {});
      }

      // Signal any listening dashboards (Today's Focus) that a new check-in
      // just landed, so they can regenerate their plan around it.
      try {
        window.dispatchEvent(new CustomEvent('theralink:check-in-saved', {
          detail: { checkInId: inserted?.id },
        }));
      } catch { /* noop */ }

      // Refresh the shared intelligence profile so every AI surface (Thera,
      // Today's Focus, greeting, digests, nudges) sees the new signal.
      // Fire-and-forget — never blocks the user's check-in flow.
      supabase.functions.invoke('update-intelligence-profile', { body: {} }).catch(() => {});


      setStep(goToTailored ? 'tailored' : 'done');
    } catch (err: any) {
      console.error('check in save failed', err);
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
              <div className="font-medium text-foreground mb-1">Quick check in</div>
              <div className="text-sm text-muted-foreground">Mood, feelings, body, energy and sleep. All tapping, no writing.</div>
            </button>
            <button
              onClick={() => { setMode('guided'); setStep('open'); }}
              className="w-full text-left p-5 rounded-xl border border-card-border bg-card hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="font-medium text-foreground mb-1">Full check in</div>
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
          <h1 className="text-2xl md:text-3xl font-medium text-foreground mb-2">Where are you right now?</h1>
          <p className="text-sm text-muted-foreground mb-8">Tap only. Nothing here needs writing.</p>

          <MoodGradient
            value={moodGradient}
            touched={moodSet}
            onChange={(v) => { setMoodGradient(v); setMoodSet(true); }}
          />

          <div className="mt-10 space-y-8">
            <TapGroup
              label="What's here?"
              hint="Pick up to three."
              options={QUICK_FEELINGS}
              selected={quickFeelings}
              onToggle={(v) =>
                setQuickFeelings((prev) =>
                  prev.includes(v)
                    ? prev.filter((x) => x !== v)
                    : prev.length >= 3 ? prev : [...prev, v],
                )
              }
            />

            <TapGroup
              label="Your body"
              options={QUICK_BODY}
              selected={quickBody ? [quickBody] : []}
              onToggle={(v) => setQuickBody((prev) => (prev === v ? null : v))}
            />

            <TapScale
              label="Energy"
              options={SCALE_LABELS}
              value={energyLevel}
              onChange={(v) => setEnergyLevel((prev) => (prev === v ? null : v))}
            />

            <TapScale
              label="Last night's sleep"
              options={SCALE_LABELS}
              value={sleepQuality}
              onChange={(v) => setSleepQuality((prev) => (prev === v ? null : v))}
            />

            <TapScale
              label="How loud is it in your head?"
              options={INTENSITY_LABELS}
              value={quickIntensity}
              onChange={(v) => setQuickIntensity((prev) => (prev === v ? null : v))}
            />
          </div>

          <div className="mt-10 space-y-3">
            <EntrySharingControl
              value={sharing}
              onChange={setSharing}
              therapistConnected={therapistConnected}
            />
            <Button
              onClick={() => completeAndSave()}
              disabled={submitting || !moodSet}
              className="w-full"
            >
              {submitting ? 'Saving…' : 'Save check in'} <Check className="h-4 w-4 ml-1" />
            </Button>
            {!moodSet && (
              <p className="text-center text-xs text-muted-foreground">
                Place your mood above to save.
              </p>
            )}
          </div>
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
                  {freeText.length > 0 ? `${freeText.length}/${MAX_FREE}` : 'A word, a sentence, a paragraph. anything.'}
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

              {/* Optional sleep & energy capture */}
              <div className="space-y-4 pt-2 border-t border-border/60">
                <p className="text-xs text-muted-foreground">Optional. helps track patterns over time</p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground">Sleep quality last night</span>
                    <span className="text-primary font-medium">
                      {sleepQuality !== null ? `${sleepQuality}/5` : '.'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={sleepQuality ?? 3}
                    onChange={(e) => setSleepQuality(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary bg-muted"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Restless</span><span>Restful</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-foreground">Energy today</span>
                    <span className="text-primary font-medium">
                      {energyLevel !== null ? `${energyLevel}/5` : '.'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={energyLevel ?? 3}
                    onChange={(e) => setEnergyLevel(Number(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-primary bg-muted"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Drained</span><span>Energised</span>
                  </div>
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
              {(() => {
                const ACTIONS: Record<NeedType, { icon: any; title: string; sub: string; route: string }> = {
                  calm_body: { icon: Wind, title: 'Try a 2-minute grounding reset', sub: 'A short body-first reset to settle your system.', route: '/moments/ground' },
                  make_sense: { icon: MessageCircle, title: 'Talk it through with Thera', sub: 'Bring it into a conversation and untangle it.', route: '/thera' },
                  be_heard: { icon: Pencil, title: "Write what's loudest", sub: 'Get it out of your head and onto the page.', route: '/journal?compose=1' },
                };
                const primaryKey: NeedType = needType ?? 'calm_body';
                const primary = ACTIONS[primaryKey];
                const secondaryKeys = (Object.keys(ACTIONS) as NeedType[]).filter((k) => k !== primaryKey);
                const PrimaryIcon = primary.icon;
                return (
                  <div className="space-y-7">
                    <div className="space-y-1.5">
                      <p className="text-xs font-medium text-primary uppercase tracking-wider">Based on how you're feeling</p>
                      <h2 className="text-2xl font-display font-light text-foreground">A few things that might help</h2>
                    </div>

                    {/* Start here */}
                    <section className="space-y-2.5">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Start here</p>
                      <button
                        onClick={() => navigate(primary.route)}
                        className="w-full text-left p-5 rounded-2xl border-[1.5px] border-primary/40 bg-primary/5 hover:border-primary hover:bg-primary/10 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-background border border-primary/20 flex items-center justify-center shrink-0">
                            <PrimaryIcon className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground text-base">{primary.title}</div>
                            <div className="text-sm text-muted-foreground mt-1">{primary.sub}</div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-primary mt-3 shrink-0" />
                        </div>
                      </button>
                    </section>

                    {/* Also helpful */}
                    <section className="space-y-2.5">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Also helpful</p>
                      <div className="space-y-2">
                        {secondaryKeys.map((k) => {
                          const a = ACTIONS[k];
                          const Icon = a.icon;
                          return (
                            <button
                              key={k}
                              onClick={() => navigate(a.route)}
                              className="w-full text-left p-4 rounded-2xl border border-card-border bg-card hover:border-primary/40 transition-colors"
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
                                  <Icon className="h-4 w-4 text-foreground/70" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-foreground">{a.title}</div>
                                  <div className="text-xs text-muted-foreground mt-0.5">{a.sub}</div>
                                </div>
                                <ArrowRight className="h-4 w-4 text-muted-foreground mt-2 shrink-0" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    {/* Build longer-term skills */}
                    <section className="space-y-2.5">
                      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Build longer-term skills</p>
                      <button
                        onClick={() => navigate('/tracks')}
                        className="w-full text-left p-4 rounded-2xl border border-card-border bg-card hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
                            <BookOpen className="h-4 w-4 text-foreground/70" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground">Start a Guided Track</div>
                            <div className="text-xs text-muted-foreground mt-0.5">Structured, expert-designed modules at your own pace.</div>
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground mt-2 shrink-0" />
                        </div>
                      </button>
                    </section>

                    {/* Footer */}
                    <div className="space-y-3 pt-2">
                      <EntrySharingControl
                        value={sharing}
                        onChange={setSharing}
                        therapistConnected={therapistConnected}
                      />
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={goBack} className="flex-1">
                          <ArrowLeft className="h-4 w-4 mr-1" /> Back
                        </Button>
                        <Button onClick={() => setStep('done')} className="flex-1">
                          I'm done <Check className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                      <button
                        onClick={() => navigate('/dashboard')}
                        className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        Continue to Dashboard
                      </button>
                    </div>
                  </div>
                );
              })()}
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
      <CrisisSupportDialog
        open={showCrisis}
        onClose={() => setShowCrisis(false)}
        terms={crisisTerms}
      />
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

function TapGroup({
  label, hint, options, selected, onToggle,
}: {
  label: string;
  hint?: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = selected.includes(o);
          return (
            <button
              key={o}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(o)}
              className={`px-3.5 py-2 rounded-full text-sm border transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-foreground border-card-border hover:border-primary/40'
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function TapScale({
  label, options, value, onChange,
}: {
  label: string;
  options: readonly string[];
  value: number | null;
  onChange: (value: number) => void;
}) {
  return (
    <section>
      <p className="text-sm font-medium text-foreground mb-3">{label}</p>
      <div className="grid grid-cols-5 gap-1.5">
        {options.map((o, i) => {
          const score = i + 1;
          const active = value === score;
          return (
            <button
              key={o}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(score)}
              className={`py-2.5 px-1 rounded-xl text-[11px] leading-tight border transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-card text-muted-foreground border-card-border hover:border-primary/40'
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </section>
  );
}
