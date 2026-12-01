import { SplashScreen } from '@/components/SplashScreen';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation, Trans } from 'react-i18next';
import confetti from 'canvas-confetti';
import { ArrowRight, ArrowLeft, Lock, Check, Shield, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { getPendingInvite } from '@/lib/invitation';
import { invokeFn } from '@/lib/invokeFn';
import { useToast } from '@/hooks/use-toast';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import riverPhoto from '@/assets/auth-misty-river.webp';
import cosyPhoto from '@/assets/circle-everyday.webp';
import hillsPhoto from '@/assets/circle-hills.webp';
import stonesPhoto from '@/assets/focus-stones.webp';
import valleyPhoto from '@/assets/home-valley.webp';
import jettyPhoto from '@/assets/topic-overthinking.webp';
import lakePhoto from '@/assets/auth-forest-lake.webp';
import { LifeExperienceStep } from '@/components/onboarding/LifeExperienceStep';
import { InviteCodeRedeemer } from '@/components/invite/InviteCodeRedeemer';
import { countries } from '@/components/settings/LocationSection';
import type { UserLifeExperience } from '@/lib/lifeExperiences';
import { readGuestDraft, writeGuestDraft, clearGuestDraft, isGuestDraftComplete, safeLocalPath } from '@/lib/guestOnboarding';

const ROLE_KEY = 'theralink_role_intent';
const TOTAL = 7;
/** One quiet photo per step (name, therapist, invite, goals, about you, on your mind, safety). */
const STEP_PHOTOS = [riverPhoto, cosyPhoto, hillsPhoto, stonesPhoto, valleyPhoto, jettyPhoto, lakePhoto];

// Warm the browser cache so moving between steps never waits on a photo.
if (typeof window !== 'undefined') {
  for (const src of STEP_PHOTOS) { const img = new Image(); img.src = src; }
}

/**
 * Nothing was persisted until the very last step, so abandoning the tab
 * mid-flow — closing it, a crash, just coming back tomorrow — lost every
 * answer and forced a full restart. This autosaves the in-progress answers
 * (not the invite-sending sub-form, since replaying that automatically on
 * resume could re-trigger an email) to localStorage, keyed per user so it
 * can't leak across accounts on a shared device. theralink_draft_ prefix
 * is already swept on sign-out (see auth.tsx's signOut), consistent with
 * every other autosaved draft in the app.
 */
export interface OnboardingDraft {
  step: number;
  firstName: string;
  hasTherapist: 'yes' | 'no' | null;
  goals: string[];
  customGoals: string[];
  lifeExperiences: UserLifeExperience[];
  focusDetails?: Record<string, string>;
  demoAge: string;
  demoTherapyType: string;
  demoRegion: string;
  eligibility: boolean;
}
function onboardingDraftKey(userId: string) {
  return `theralink_draft_onboarding_${userId}`;
}
function readOnboardingDraft(userId: string): OnboardingDraft | null {
  try {
    const raw = localStorage.getItem(onboardingDraftKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as OnboardingDraft) : null;
  } catch {
    return null;
  }
}
function writeOnboardingDraft(userId: string, draft: OnboardingDraft) {
  try {
    localStorage.setItem(onboardingDraftKey(userId), JSON.stringify(draft));
  } catch {
    // private browsing / storage full / blocked — onboarding still works,
    // it just won't resume after an abandoned tab.
  }
}
function clearOnboardingDraft(userId: string) {
  try {
    localStorage.removeItem(onboardingDraftKey(userId));
  } catch { /* ignore */ }
}

const GOAL_OPTIONS = [
  { id: 'support_between_sessions', labelKey: 'onboarding.goals.supportBetweenSessions' },
  { id: 'track_feelings', labelKey: 'onboarding.goals.trackFeelings' },
  { id: 'feel_less_alone', labelKey: 'onboarding.goals.feelLessAlone' },
  { id: 'prepare_for_sessions', labelKey: 'onboarding.goals.prepareForSessions' },
  { id: 'reflect_on_whats_happening', labelKey: 'onboarding.goals.reflectOnWhatsHappening' },
  { id: 'learn_coping_skills', labelKey: 'onboarding.goals.learnCopingSkills' },
  { id: 'calm_my_body', labelKey: 'onboarding.goals.calmMyBody' },
  { id: 'make_sense_of_thoughts', labelKey: 'onboarding.goals.makeSenseOfThoughts' },
  { id: 'steadier_routine', labelKey: 'onboarding.goals.steadierRoutine' },
  { id: 'process_something_hard', labelKey: 'onboarding.goals.processSomethingHard' },
  { id: 'find_a_therapist', labelKey: 'onboarding.goals.findATherapist' },
  { id: 'just_exploring', labelKey: 'onboarding.goals.justExploring' },
];

export default function Onboarding() {
  usePageMeta(PAGE_META.onboarding);
  const { t, i18n } = useTranslation('auth');
  const { user, profile, loading: authLoading, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [hasTherapist, setHasTherapist] = useState<'yes' | 'no' | null>(null);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteConnected, setInviteConnected] = useState(false);
  const [inviteMode, setInviteMode] = useState<'have' | 'invite'>('have');
  const [invTherapistName, setInvTherapistName] = useState('');
  const [invTherapistEmail, setInvTherapistEmail] = useState('');
  const [invNote, setInvNote] = useState('');
  const [invSending, setInvSending] = useState(false);
  const [invSent, setInvSent] = useState(false);
  const [goals, setGoals] = useState<string[]>([]);
  const [customGoals, setCustomGoals] = useState<string[]>([]);
  const [customGoalDraft, setCustomGoalDraft] = useState('');
  const [lifeExperiences, setLifeExperiences] = useState<UserLifeExperience[]>([]);
  const [focusDetails, setFocusDetails] = useState<Record<string, string>>({});
  const [eligibility, setEligibility] = useState(false);
  const [demoAge, setDemoAge] = useState('');
  const [demoTherapyType, setDemoTherapyType] = useState('');
  const [demoRegion, setDemoRegion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  // When the user arrived from a therapist invite link (or is already linked),
  // we skip the "are you working with a therapist?" questions entirely.
  const [invitedTherapistName, setInvitedTherapistName] = useState<string | null>(null);
  const cameFromInvite = invitedTherapistName !== null;
  // Which draft (a user id, or 'guest') has been restored on this mount.
  const draftRestoredRef = useRef<string | null>(null);
  const isGuest = !authLoading && !user;
  // Set when a finished guest draft was adopted after sign-up: setup then
  // completes on its own instead of asking every question again.
  const [autoCompleting, setAutoCompleting] = useState(false);
  const autoCompleteStartedRef = useRef(false);

  // Auth + role gate
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      // New visitors answer the questions first, then create their account.
      try { localStorage.setItem(ROLE_KEY, 'client'); } catch { /* optional */ }
      return;
    }
    const stored = (profile as any)?.intent_role || localStorage.getItem(ROLE_KEY);
    if (!stored) { navigate('/role-select', { replace: true }); return; }
    if (stored === 'therapist') { navigate('/therapist/onboarding', { replace: true }); return; }
    if (profile?.onboarding_completed) navigate('/dashboard', { replace: true });
  }, [user, profile, authLoading, navigate]);

  useEffect(() => () => { if (completionTimerRef.current) clearTimeout(completionTimerRef.current); }, []);

  // Resume right where they left off if a previous attempt was abandoned
  // (closed tab, crash, came back tomorrow) rather than restarting blank.
  useEffect(() => {
    if (authLoading) return;
    const owner = user?.id ?? 'guest';
    if (draftRestoredRef.current === owner) return;
    draftRestoredRef.current = owner;
    let draft: OnboardingDraft | null;
    if (!user) {
      draft = readGuestDraft();
      const next = safeLocalPath(searchParams.get('next'));
      if (next) {
        try { sessionStorage.setItem('theralink_post_onboarding_redirect', next); } catch { /* optional */ }
      }
    } else {
      // Answers given before the account existed are adopted once, then removed.
      const guest = readGuestDraft();
      if (guest) {
        clearGuestDraft();
        draft = guest;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring from an external store (on-device guest draft) on mount, not derivable from render
        if (guest.inviteCode) setInviteCode(guest.inviteCode);
        const after = safeLocalPath(guest.redirectAfter);
        if (after) {
          try { sessionStorage.setItem('theralink_post_onboarding_redirect', after); } catch { /* optional */ }
        }
        if (isGuestDraftComplete(guest)) setAutoCompleting(true);
      } else {
        draft = readOnboardingDraft(user.id);
      }
    }
    if (!draft) return;
    if (typeof draft.step === 'number' && draft.step >= 1 && draft.step <= TOTAL) setStep(draft.step);
    if (typeof draft.firstName === 'string') setFirstName(draft.firstName);
    if (draft.hasTherapist === 'yes' || draft.hasTherapist === 'no') setHasTherapist(draft.hasTherapist);
    if (Array.isArray(draft.goals)) setGoals(draft.goals);
    if (Array.isArray(draft.customGoals)) setCustomGoals(draft.customGoals);
    if (Array.isArray(draft.lifeExperiences)) setLifeExperiences(draft.lifeExperiences);
    if (draft.focusDetails && typeof draft.focusDetails === 'object') setFocusDetails(draft.focusDetails);
    if (typeof draft.demoAge === 'string') setDemoAge(draft.demoAge);
    if (typeof draft.demoTherapyType === 'string') setDemoTherapyType(draft.demoTherapyType);
    if (typeof draft.demoRegion === 'string') setDemoRegion(draft.demoRegion);
    if (typeof draft.eligibility === 'boolean') setEligibility(draft.eligibility);
  }, [user, authLoading, searchParams]);

  // Quietly autosave as they go — see OnboardingDraft above for why.
  useEffect(() => {
    if (authLoading || draftRestoredRef.current !== (user?.id ?? 'guest')) return;
    const draft = {
      step, firstName, hasTherapist, goals, customGoals, lifeExperiences, focusDetails,
      demoAge, demoTherapyType, demoRegion, eligibility,
    };
    if (!user) {
      // Nothing typed yet: don't leave an empty draft behind.
      if (!firstName.trim() && step === 1) return;
      writeGuestDraft({ ...draft, inviteCode, savedAt: Date.now() });
      return;
    }
    writeOnboardingDraft(user.id, draft);
  }, [authLoading, inviteCode, user, step, firstName, hasTherapist, goals, customGoals, lifeExperiences, focusDetails, demoAge, demoTherapyType, demoRegion, eligibility]);

  // Detect an invite-link arrival: a stored pending token, or an already
  // attached therapist connection created moments ago at signup.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const token = getPendingInvite();
      if (token) {
        try {
          // Email invitations (client_invitations) first, then legacy tokens.
          const { data: inv } = await supabase.rpc('verify_client_invitation', { _token: token });
          const invRow = Array.isArray(inv) && inv.length > 0 ? (inv[0] as any) : null;
          if (!cancelled && invRow && (invRow.status === 'pending' || invRow.status === 'accepted')) {
            setInvitedTherapistName(invRow.therapist_display_name || t('onboarding.defaultTherapistName'));
            setHasTherapist('yes');
            return;
          }
          const { data } = await supabase.rpc('lookup_invite_token', { p_token: token });
          const row = Array.isArray(data) && data.length > 0 ? (data[0] as any) : null;
          if (!cancelled && row) {
            setInvitedTherapistName(row.therapist_display_name || t('onboarding.defaultTherapistName'));
            setHasTherapist('yes');
            return;
          }
        } catch { /* fall through to connection check */ }
      }
      const { data: link } = await supabase
        .from('therapist_clients')
        .select('therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();
      if (cancelled || !link) return;
      const { data: prof } = await supabase
        .from('profiles')
        .select('public_display_name, nickname')
        .eq('id', (link as any).therapist_user_id)
        .maybeSingle();

      if (cancelled) return;
      setInvitedTherapistName(
        (prof as any)?.public_display_name || (prof as any)?.nickname || t('onboarding.defaultTherapistName'),
      );
      setHasTherapist('yes');
    })();
    return () => { cancelled = true; };
  }, [user, t]);

  const toggleGoal = (id: string) => {
    setGoals((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);
  };

  const addCustomGoal = () => {
    const v = customGoalDraft.trim().slice(0, 80);
    if (!v) return;
    if (customGoals.includes(v)) { setCustomGoalDraft(''); return; }
    setCustomGoals((prev) => [...prev, v]);
    setCustomGoalDraft('');
  };
  const removeCustomGoal = (v: string) => {
    setCustomGoals((prev) => prev.filter((x) => x !== v));
  };

  // Derive step flow — step 3 (invite code) is skipped if hasTherapist === 'no'
  const goNext = () => {
    if (step === 1 && cameFromInvite) setStep(4);
    else if (step === 2 && hasTherapist === 'no') setStep(4);
    else setStep(step + 1);
  };
  const goBack = () => {
    if (step === 4 && cameFromInvite) setStep(1);
    else if (step === 4 && hasTherapist === 'no') setStep(2);
    else setStep(step - 1);
  };

  const canNext =
    (step === 1 && firstName.trim().length > 0) ||
    (step === 2 && hasTherapist !== null) ||
    (step === 3) || // invite code optional
    (step === 4 && (goals.length > 0 || customGoals.length > 0)) ||
    // Age range and region are required; Theralink is for adults only (see Privacy Policy, Children's Privacy).
    (step === 5 && !!demoAge && demoAge !== 'under_18' && !!demoRegion) ||
    (step === 6 && lifeExperiences.length > 0) || // what's on your mind is required
    (step === 7 && eligibility);

  const fireConfetti = () => {
    const colors = ['hsl(var(--sage))', '#b8975a', 'hsl(var(--forest))', '#f5ede8'];
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 }, colors });
  };

  const handleComplete = async () => {
    // Never create or complete an account for someone who said they're under 18.
    if (demoAge === 'under_18') { setAutoCompleting(false); setStep(5); return; }
    if (!user) {
      // Answers are kept on this device; the account is created next.
      const next = safeLocalPath(searchParams.get('next'));
      writeGuestDraft({
        step: TOTAL, firstName, hasTherapist, goals, customGoals, lifeExperiences, focusDetails,
        demoAge, demoTherapyType, demoRegion, eligibility,
        inviteCode: inviteCode.trim(), ready: true, redirectAfter: next, savedAt: Date.now(),
      });
      try { localStorage.setItem(ROLE_KEY, 'client'); } catch { /* optional */ }
      navigate(`/auth?mode=signup${next ? `&redirect=${encodeURIComponent(next)}` : ''}`);
      return;
    }
    setSubmitting(true);
    try {
      const profileUpdate: Record<string, unknown> = {
        intent_role: 'client',
        nickname: firstName.trim(),
        onboarding_goals: goals,
        custom_onboarding_goals: customGoals,
        eligibility_confirmed: true,
        onboarding_completed: true,
      };
      if (lifeExperiences.length > 0) {
        profileUpdate.life_experiences = lifeExperiences as unknown as Record<string, unknown>;
        const selectedKeys = new Set(lifeExperiences.flatMap((g) => g.items.map((id) => id.replace(/^custom:/, ''))));
        const ctx = Object.fromEntries(Object.entries(focusDetails).filter(([k, v]) => selectedKeys.has(k) && v.trim()));
        if (Object.keys(ctx).length) profileUpdate.focus_area_context = ctx;
      }
      // Own words typed under "What's on your mind" are stored as custom:
      // items; Today's Focus reads them from custom_focus_areas.
      const ownWords = Array.from(new Set(lifeExperiences.flatMap((g) => g.items)
        .filter((id) => id.startsWith('custom:'))
        .map((id) => id.replace(/^custom:/, '').trim().slice(0, 80))
        .filter(Boolean)));
      if (ownWords.length) profileUpdate.custom_focus_areas = ownWords;
      if (demoAge) profileUpdate.age_range = demoAge;
      if (demoTherapyType) profileUpdate.support_preference = demoTherapyType;
      if (demoRegion) profileUpdate.country = demoRegion;

      const { error } = await supabase
        .from('profiles')
        .update(profileUpdate as any)
        .eq('id', user.id);
      if (error) throw error;

      // Build Today's Focus from these answers now, rather than an empty plan.
      try { localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10)); } catch { /* ignore */ }
      void invokeFn('generate-focus-plan', {
        force: true,
        local_hour: new Date().getHours(),
        custom_text: ownWords[0],
        life_experiences: lifeExperiences.flatMap((g) => g.items.filter((id) => !id.startsWith('custom:'))),
        custom_focus_areas: ownWords,
        language: i18n.language,
      }).catch(() => {});
      await refreshProfile();
      clearOnboardingDraft(user.id);
      setDone(true);
      // The welcome celebration plays on the dashboard, and the tour only
      // fades in once the confetti has settled. A real timestamp (rather
      // than a flat delay guessed from this point) lets AppTour compute how
      // much of the settle time is actually left by the time it's ready to
      // show itself, instead of over- or under-waiting regardless of how
      // long its own profile fetch and the intervening navigation took.
      // Someone heading somewhere else first (e.g. Find a therapist) gets the
      // celebration and tour when they reach their home screen, not now.
      let postRedirect: string | null = null;
      try { postRedirect = safeLocalPath(sessionStorage.getItem('theralink_post_onboarding_redirect')); } catch { /* optional */ }
      const goingHome = !postRedirect || postRedirect === '/dashboard';
      try {
        sessionStorage.setItem('theralink_welcome_confetti', '1');
        sessionStorage.setItem('theralink_tour_after_confetti', '1');
        if (goingHome) sessionStorage.setItem('theralink_confetti_fired_at', String(Date.now()));
        else sessionStorage.removeItem('theralink_confetti_fired_at');
      } catch { /* non-blocking */ }
      if (goingHome) fireConfetti();
      // Welcome first, connection confirmation after.
      toast({ title: t('onboarding.welcomeToastTitle'), description: t('onboarding.welcomeToastDescription') });

      // The code is normally redeemed inline on the invite step. This is the
      // safety net for anyone who typed one and pressed straight through.
      if (hasTherapist === 'yes' && !inviteConnected && inviteCode.trim().length > 0) {
        // This is a best-effort safety net, not the main account write
        // above — a failure here (bad code, network blip) must never skip
        // scheduling the redirect below and leave the person stuck on the
        // "taking you to your space" screen with no way forward.
        try {
          const { data } = await supabase.rpc('redeem_invite_code' as any, { _code: inviteCode.trim() });
          const res = (data ?? {}) as { ok?: boolean; therapist_name?: string | null };
          if (res.ok) {
            toast({
              title: t('onboarding.connectedToastTitle'),
              description: t('onboarding.connectedToastDescription', { name: res.therapist_name || t('onboarding.defaultTherapistName') }),
            });
          } else {
            toast({
              title: t('onboarding.codeNotAddedTitle'),
              description: t('onboarding.codeNotAddedDescription'),
            });
          }
        } catch (e) {
          console.error('Failed to redeem invite code:', e);
          toast({
            title: t('onboarding.codeNotAddedTitle'),
            description: t('onboarding.codeNotAddedDescription'),
          });
        }
      } else if (inviteConnected) {
        toast({ title: t('onboarding.connectedToastTitle'), description: t('onboarding.connectedGenericDescription') });
      }



      // Load the next screen during the confetti so there's no blank pause.
      void import('@/pages/Dashboard').catch(() => {});
      void import('@/pages/FindSupport').catch(() => {});
      completionTimerRef.current = setTimeout(() => {
        if (postRedirect) {
          try { sessionStorage.removeItem('theralink_post_onboarding_redirect'); } catch { /* optional */ }
          navigate(postRedirect, { replace: true });
        } else {
          navigate('/dashboard', { replace: true });
        }
      }, goingHome ? 2200 : 900);
    } catch (e: any) {
      setAutoCompleting(false);
      toast({ title: t('onboarding.genericErrorTitle'), description: e.message ?? t('onboarding.genericErrorDescription'), variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  // Finish setup straight away for answers given before sign-up.
  useEffect(() => {
    if (!autoCompleting || !user || autoCompleteStartedRef.current) return;
    autoCompleteStartedRef.current = true;
    void handleComplete();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once, after the adopted answers are in state
  }, [autoCompleting, user]);

  if (authLoading) {
    return <SplashScreen />;
  }

  if (done || (autoCompleting && !!user)) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center"
      >
        <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center mb-6">
          <TheralinkLogo size="lg" />
        </div>
        <h1 className="font-display font-light text-3xl text-foreground tracking-tight">
          {t('onboarding.welcome')} {firstName.trim() && <em className="text-gold not-italic italic">{firstName.split(' ')[0]}</em>}
        </h1>
        <p className="text-muted-foreground mt-3 max-w-sm">
          {t('onboarding.takingYouToYourSpace')}
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="min-h-screen bg-background lg:flex"
    >
      {/* Desktop photo panel — starts on the sign-in page's photo so the
          arrival journey feels continuous, then fades to a calm photo for
          each step. Phones get a slim photo strip above the progress bar. */}
      <div className="relative hidden lg:block w-[460px] shrink-0 overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.img
            key={step}
            src={STEP_PHOTOS[step - 1] ?? riverPhoto}
            alt=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
      </div>
      <div className="flex-1 py-8 px-5 lg:flex lg:items-center lg:justify-center">
      <div className="max-w-md mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
          <span className="font-display text-[28px] tracking-tight text-forest">Theralink</span>
          {isGuest ? (
            <Link to="/auth" className="text-[12px] text-muted-foreground hover:text-foreground underline-offset-2 hover:underline">
              {t('onboarding.guest.haveAccount', 'Already have an account? Log in')}
            </Link>
          ) : (
          <button
            type="button"
            onClick={() => {
              if (window.confirm(t('onboarding.signOutConfirm'))) void signOut();
            }}
            className="text-[11px] text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
          >
            {t('onboarding.signOut')}
          </button>
          )}
        </div>

        <div className="relative mb-6 h-24 overflow-hidden rounded-2xl lg:hidden" aria-hidden="true">
          <AnimatePresence initial={false}>
            <motion.img
              key={step}
              src={STEP_PHOTOS[step - 1] ?? riverPhoto}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
        </div>

        {/* Progress */}
        <div className="mb-8 space-y-2.5">
          <p className="text-[15px] text-foreground/80">{t('onboarding.stepOf', { step, total: TOTAL })}</p>
          <div className="flex gap-1">
            {Array.from({ length: TOTAL }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'flex-1 h-1.5 rounded-full transition-all duration-500',
                  i < step ? 'bg-forest' : 'bg-muted'
                )}
              />
            ))}
          </div>
        </div>

        <div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step1.heading" t={t} components={{ 1: <em className="text-gold not-italic italic" /> }} />
                </h2>
                <div className="space-y-2">
                  <Label>{t('onboarding.step1.firstNameLabel')}</Label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={t('onboarding.step1.firstNamePlaceholder')} maxLength={40} autoFocus />
                  <p className="text-xs text-muted-foreground">{t('onboarding.step1.firstNameHelper')}</p>
                </div>
                {cameFromInvite && (
                  <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
                    <p className="text-sm text-foreground">
                      <Trans i18nKey="onboarding.step1.connectedAfterSignup" t={t} values={{ name: invitedTherapistName }} components={{ 1: <strong /> }} />
                    </p>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {t('onboarding.step1.whatTheralinkIs', 'Theralink is here for emotional support, understanding yourself better, and steady personal growth — alongside your therapist\'s care, not instead of it.')}
                </p>
                <p className="text-xs text-muted-foreground">
                  <Trans
                    i18nKey="onboarding.crisisNote"
                    t={t}
                    defaults="If you're ever in danger, call <1>112</1> or see <3>crisis support</3>."
                    components={{
                      1: <a href="tel:112" className="font-medium text-foreground underline underline-offset-2" />,
                      3: <Link to="/get-help" className="font-medium text-foreground underline underline-offset-2" />,
                    }}
                  />
                </p>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step2.heading" t={t} components={{ 1: <em className="text-gold not-italic italic" /> }} />
                </h2>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'yes', label: t('onboarding.step2.yes') },
                    { id: 'no', label: t('onboarding.step2.notYet') },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHasTherapist(opt.id as 'yes' | 'no')}
                      className={cn(
                        'h-16 rounded-2xl border text-[16px] font-medium font-sans text-left px-5 transition-colors',
                        hasTherapist === opt.id ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && hasTherapist === 'yes' && (
              <motion.div key="s3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step3.heading" t={t} components={{ 1: <em className="text-gold not-italic italic" /> }} />
                </h2>

                {isGuest ? (
                  <div className="space-y-2">
                    <Label htmlFor="guest-invite-code">{t('onboarding.step3.inviteLinkLabel')}</Label>
                    <Input
                      id="guest-invite-code"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.slice(0, 300))}
                      autoComplete="off"
                      maxLength={300}
                    />
                    <p className="text-xs text-muted-foreground">{t('onboarding.guest.codeLater', "We'll connect you once your account is created.")}</p>
                    <p className="text-xs text-muted-foreground">{t('onboarding.guest.inviteLater', 'You can also invite your therapist by email once your account is set up.')}</p>
                  </div>
                ) : (<>
                <div className="inline-flex items-center p-1 rounded-full border border-card-border bg-muted/40" role="tablist">
                  <button
                    type="button"
                    onClick={() => setInviteMode('have')}
                    className={cn(
                      'h-9 px-4 rounded-full text-xs font-medium transition-colors',
                      inviteMode === 'have' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {t('onboarding.step3.haveInviteLink')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setInviteMode('invite')}
                    className={cn(
                      'h-9 px-4 rounded-full text-xs font-medium transition-colors',
                      inviteMode === 'invite' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {t('onboarding.step3.inviteMyTherapist')}
                  </button>
                </div>

                {inviteMode === 'have' ? (
                  <InviteCodeRedeemer
                    label={t('onboarding.step3.inviteLinkLabel')}
                    helper={t('onboarding.step3.inviteLinkHelper')}
                    onCodeChange={setInviteCode}
                    onConnected={() => {
                      setInviteConnected(true);
                      setInviteCode('');
                    }}
                    onSkip={() => {
                      setInviteCode('');
                      goNext();
                    }}
                  />
                ) : invSent ? (
                  <div className="p-4 rounded-2xl border border-primary/30 bg-primary/5 space-y-1">
                    <p className="text-sm font-medium text-foreground">{t('onboarding.step3.invitationSent')}</p>
                    <p className="text-xs text-muted-foreground">
                      {t('onboarding.step3.emailedTherapist', { name: invTherapistName || t('onboarding.defaultTherapistName') })}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>{t('onboarding.step3.therapistNameLabel')}</Label>
                      <Input value={invTherapistName} onChange={(e) => setInvTherapistName(e.target.value)} placeholder={t('onboarding.step3.therapistNamePlaceholder')} maxLength={120} />
                    </div>
                    <div className="space-y-2">
                      <Label>{t('onboarding.step3.therapistEmailLabel')}</Label>
                      <Input type="email" value={invTherapistEmail} onChange={(e) => setInvTherapistEmail(e.target.value)} placeholder={t('onboarding.step3.therapistEmailPlaceholder')} maxLength={200} />
                    </div>
                    <div className="space-y-2">
                      <Label>{t('onboarding.step3.personalNoteLabel')} <span className="text-muted-foreground font-normal">{t('onboarding.step3.optional')}</span></Label>
                      <Input value={invNote} onChange={(e) => setInvNote(e.target.value)} placeholder={t('onboarding.step3.personalNotePlaceholder')} maxLength={280} />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={invSending || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invTherapistEmail.trim())}
                      onClick={async () => {
                        setInvSending(true);
                        try {
                          const { data, error } = await invokeFn<any>('send-client-therapist-invite', {
                            therapistName: invTherapistName.trim(),
                            therapistEmail: invTherapistEmail.trim(),
                            note: invNote.trim(),
                            clientName: firstName.trim() || t('onboarding.defaultClientName'),
                          });
                          if (error) throw error;
                          setInvSent(true);
                          if (data?.emailSent === false) {
                            toast({
                              title: t('onboarding.step3.invitationSavedTitle'),
                              description: t('onboarding.step3.invitationSavedDescription', { url: data?.joinUrl ?? '' }),
                            });
                          } else {
                            toast({ title: t('onboarding.step3.invitationSentTitle'), description: t('onboarding.step3.invitationSentDescription', { name: invTherapistName || t('onboarding.defaultTherapistName') }) });
                          }
                        } catch (e: any) {
                          console.warn('invite therapist failed', e);
                          const status = e?.context?.status ?? e?.status;
                          const description =
                            status === 400
                              ? t('onboarding.step3.invalidEmailDescription')
                              : status === 401
                                ? t('onboarding.step3.sessionExpiredDescription')
                                : status === 429
                                  ? t('onboarding.step3.tooManyInvitesDescription')
                                  : t('onboarding.step3.genericErrorDescription');
                          toast({ title: t('onboarding.step3.couldNotSendTitle'), description, variant: 'destructive' });
                        } finally {
                          setInvSending(false);
                        }
                      }}

                      className="w-full"
                    >
                      {invSending ? t('onboarding.step3.sending') : t('onboarding.step3.sendInvitation')}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      {t('onboarding.step3.inviteEmailHelper')}
                    </p>
                  </div>
                )}
                </>)}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step4.heading" t={t} components={{ 1: <em className="text-gold not-italic italic" /> }} />
                </h2>
                <p className="text-xs text-muted-foreground">{t('onboarding.step4.helper')}</p>
                <div className="grid grid-cols-1 gap-2">
                  {GOAL_OPTIONS.map((g) => {
                    const active = goals.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleGoal(g.id)}
                        className={cn(
                          'w-full flex items-center gap-2 text-left px-4 py-3 rounded-2xl border text-sm font-medium font-sans transition-colors',
                          active ? 'border-primary bg-primary/10 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
                        {t(g.labelKey)}
                      </button>
                    );
                  })}
                </div>
                {customGoals.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {customGoals.map((v) => (
                      <span
                        key={v}
                        className="inline-flex items-center gap-1.5 h-10 pl-4 pr-2 rounded-full border border-primary bg-primary/10 text-sm font-medium font-sans text-foreground"
                      >
                        <Check className="h-3.5 w-3.5 text-primary" />
                        {v}
                        <button
                          type="button"
                          onClick={() => removeCustomGoal(v)}
                          aria-label={t('onboarding.step4.removeAria', { value: v })}
                          className="ml-1 w-6 h-6 rounded-full hover:bg-background/60 flex items-center justify-center text-muted-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="pt-2">
                  <Label className="text-xs text-muted-foreground">{t('onboarding.step4.somethingElse')}</Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      value={customGoalDraft}
                      onChange={(e) => setCustomGoalDraft(e.target.value.slice(0, 80))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomGoal(); } }}
                      placeholder={t('onboarding.step4.typeYourOwn')}
                      maxLength={80}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={addCustomGoal} disabled={!customGoalDraft.trim()}>
                      <Plus className="h-4 w-4 mr-1" /> {t('onboarding.step4.add')}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="s6demo" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                    <Trans i18nKey="onboarding.step6.heading" t={t} components={{ 1: <em className="text-gold not-italic italic" /> }} />
                  </h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t('onboarding.step6.helper')}
                </p>
                <div className="space-y-2">
                  <Label>{t('onboarding.step6.ageRangeLabel')} <span className="text-primary">*</span></Label>
                  <select
                    value={demoAge}
                    onChange={(e) => setDemoAge(e.target.value)}
                    className="w-full h-11 rounded-2xl border border-card-border bg-card px-4 text-sm"
                  >
                    <option value="" disabled>{t('onboarding.step6.ageRangePlaceholder')}</option>
                    <option value="under_18">{t('onboarding.step6.ageUnder18')}</option>
                    <option value="18_24">{t('onboarding.step6.age18to24')}</option>
                    <option value="25_34">{t('onboarding.step6.age25to34')}</option>
                    <option value="35_44">{t('onboarding.step6.age35to44')}</option>
                    <option value="45_54">{t('onboarding.step6.age45to54')}</option>
                    <option value="55_plus">{t('onboarding.step6.age55plus')}</option>
                  </select>
                </div>
                {demoAge === 'under_18' && (
                  <div role="status" className="space-y-3 rounded-2xl border border-card-border bg-card p-4">
                    <p className="text-sm font-medium text-foreground">
                      {t('onboarding.step6.under18Title', 'Theralink is for people aged 18 and over')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('onboarding.step6.under18Body', "We're sorry we can't make you an account. If something is weighing on you, please talk to an adult you trust, like a parent, teacher or school counsellor. If you need someone right now, these services can help.")}
                    </p>
                    <CrisisSupport compact />
                  </div>
                )}
                <div className="space-y-2">
                  <Label>{t('onboarding.step6.therapyTypeLabel')}</Label>
                  <select
                    value={demoTherapyType}
                    onChange={(e) => setDemoTherapyType(e.target.value)}
                    className="w-full h-11 rounded-2xl border border-card-border bg-card px-4 text-sm"
                  >
                    <option value="">{t('onboarding.step6.preferNotToSay')}</option>
                    <option value="self_guided">{t('onboarding.step6.selfGuided')}</option>
                    <option value="with_therapist">{t('onboarding.step6.workingWithTherapist')}</option>
                    <option value="both">{t('onboarding.step6.both')}</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>{t('onboarding.step6.regionLabel')} <span className="text-primary">*</span></Label>
                  <select
                    value={demoRegion}
                    onChange={(e) => setDemoRegion(e.target.value)}
                    className="w-full h-11 rounded-2xl border border-card-border bg-card px-4 text-sm"
                  >
                    <option value="" disabled>{t('onboarding.step6.regionPlaceholder')}</option>
                    {countries.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div key="s5life" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                <LifeExperienceStep value={lifeExperiences} onChange={setLifeExperiences} details={focusDetails} onDetailsChange={setFocusDetails} />
              </motion.div>
            )}

            {step === 7 && (
              <motion.div key="s8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <div
                  className="rounded-2xl p-6 text-center"
                  style={{ background: 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)' }}
                >
                  <div className="w-14 h-14 rounded-full bg-card/70 flex items-center justify-center mx-auto mb-4">
                    <Lock className="h-6 w-6 text-primary" strokeWidth={2.25} />
                  </div>
                  <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                    <Trans i18nKey="onboarding.step7.heading" t={t} components={{ 1: <em className="text-gold not-italic italic" /> }} />
                  </h2>
                  <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                    {t('onboarding.step7.body')}
                  </p>
                </div>

                <div
                  className="flex items-start gap-3 p-4 rounded-2xl border border-card-border bg-card cursor-pointer"
                  onClick={() => setEligibility(!eligibility)}
                >
                  <Checkbox
                    id="eligibility"
                    checked={eligibility}
                    onCheckedChange={(c) => setEligibility(c as boolean)}
                  />
                  <Label htmlFor="eligibility" className="text-xs leading-relaxed cursor-pointer">
                    {t('onboarding.step7.eligibilityLabel')}
                  </Label>
                </div>

                <p className="text-xs text-muted-foreground px-1">
                  <Trans
                    i18nKey="onboarding.crisisNote"
                    t={t}
                    defaults="If you're ever in danger, call <1>112</1> or see <3>crisis support</3>."
                    components={{
                      1: <a href="tel:112" className="font-medium text-foreground underline underline-offset-2" onClick={(e) => e.stopPropagation()} />,
                      3: <Link to="/get-help" className="font-medium text-foreground underline underline-offset-2" onClick={(e) => e.stopPropagation()} />,
                    }}
                  />
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3 mt-7">
            {step > 1 && (
              <Button variant="outline" onClick={goBack} className="flex-1">
                <ArrowLeft className="h-4 w-4" /> {t('onboarding.back')}
              </Button>
            )}
            {step < TOTAL ? (
              <Button variant="hero" onClick={goNext} disabled={!canNext} className="flex-1">
                {(step === 3 && inviteCode.trim().length === 0 && !invSent && !inviteConnected) ? t('onboarding.skip') : t('onboarding.continue')} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="hero" onClick={handleComplete} disabled={!canNext || submitting} className="flex-1">
                {submitting ? t('onboarding.settingUp') : isGuest ? t('onboarding.guest.createAccount', 'Create my account') : t('onboarding.enterTheralink')} <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
          {isGuest && (
            <p className="mt-4 text-center text-[11.5px] text-muted-foreground">
              {t('onboarding.guest.storedNote', 'Your answers stay on this device until you create your account.')}
            </p>
          )}
        </div>
      </div>
      </div>
    </motion.div>
  );
}
