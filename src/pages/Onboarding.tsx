import { SplashScreen } from '@/components/SplashScreen';
import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { stepMotion, CALM_EASE } from '@/lib/calmMotion';
import { useTranslation, Trans } from 'react-i18next';
import { ArrowLeft, Lock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { getPendingInvite, clearPendingInvite, acceptPendingInvitation } from '@/lib/invitation';
import { invokeFn } from '@/lib/invokeFn';
import { clearFocusPlanDirty, setFocusRegenInFlight } from '@/lib/focusPlanDirty';
import { useToast } from '@/hooks/use-toast';
import { LanguageSelector } from '@/components/LanguageSelector';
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
import { answersNeedHelp } from '@/lib/signUpSafety';
import { FirstStep } from '@/components/onboarding/FirstStep';
import { LifeExperienceMore, LifeExperienceStep } from '@/components/onboarding/LifeExperienceStep';
import { InviteCodeRedeemer } from '@/components/invite/InviteCodeRedeemer';
import { experienceFromLink, type UserLifeExperience } from '@/lib/lifeExperiences';
import { readGuestDraft, writeGuestDraft, clearGuestDraft, isGuestDraftComplete, safeLocalPath } from '@/lib/guestOnboarding';
import { useSay, withParts } from '@/i18n/plain';

const ROLE_KEY = 'theralink_role_intent';
// Name, therapist (+ their code), what's on your mind, then one agreement screen.
const TOTAL = 5;

const MAIN_BUTTON = 'h-auto min-h-[54px] w-full whitespace-normal rounded-full bg-forest py-2.5 text-base font-semibold text-forest-foreground hover:bg-forest/90';

/** Start in the name box only where that doesn't bring a phone keyboard up over the page. */
const HAS_KEYBOARD = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: fine)').matches;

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
 * (including the therapist they want to invite; no email is ever sent from
 * here, it only pre-fills the sharing agreement page) to localStorage, keyed per user so it
 * can't leak across accounts on a shared device. theralink_draft_ prefix
 * is already swept on sign-out (see auth.tsx's signOut), consistent with
 * every other autosaved draft in the app.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The screens of "What's been on your mind?": choosing, a few more words, then one first step to try. */
const MIND_SCREENS = ['choose', 'more', 'first'] as const;
type MindScreen = typeof MIND_SCREENS[number];

export interface OnboardingDraft {
  step: number;
  /** Which of those screens was open, so coming back from a Moment or Get help returns to it. */
  mindScreen?: MindScreen;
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
  /** The therapist they want to invite. Kept on this device; sent only after they agree what is shared. */
  therapistInvite?: { name: string; email: string; note: string };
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

export default function Onboarding() {
  const say = useSay();
  usePageMeta(PAGE_META.onboarding);
  const { t, i18n } = useTranslation('auth');
  const { user, profile, loading: authLoading, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Set while the last step saves: the profile then says onboarding is done,
  // but this screen still has to wait for Today's Focus before leaving.
  const finishingRef = useRef(false);

  const [step, setStep] = useState(1);
  const [mindScreen, setMindScreen] = useState<MindScreen>('choose');
  // Forward steps arrive from the right, Back from the left.
  const [prevStep, setPrevStep] = useState(1);
  const [stepDir, setStepDir] = useState(1);
  if (step !== prevStep) {
    setPrevStep(step);
    setStepDir(step > prevStep ? 1 : -1);
  }
  const [firstName, setFirstName] = useState('');
  const [hasTherapist, setHasTherapist] = useState<'yes' | 'no' | null>(null);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteConnected, setInviteConnected] = useState(false);
  const [inviteMode, setInviteMode] = useState<'have' | 'invite' | null>(null);
  const [invTherapistName, setInvTherapistName] = useState('');
  const [invTherapistEmail, setInvTherapistEmail] = useState('');
  const [invNote, setInvNote] = useState('');
  const [invEmailWrong, setInvEmailWrong] = useState(false);
  const [goals, setGoals] = useState<string[]>([]);
  const [customGoals, setCustomGoals] = useState<string[]>([]);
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
  // The address the invitation was sent to, so sign-up opens with it filled in.
  const [invitedEmail, setInvitedEmail] = useState('');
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
    if (profile?.onboarding_completed && !finishingRef.current) navigate('/dashboard', { replace: true });
  }, [user, profile, authLoading, navigate]);

  const mountedRef = useRef(true);
  useEffect(() => () => { mountedRef.current = false; if (completionTimerRef.current) clearTimeout(completionTimerRef.current); }, []);

  // Resume right where they left off if a previous attempt was abandoned
  // (closed tab, crash, came back tomorrow) rather than restarting blank.
  useEffect(() => {
    if (authLoading) return;
    const owner = user?.id ?? 'guest';
    if (draftRestoredRef.current === owner) return;
    draftRestoredRef.current = owner;
    let draft: OnboardingDraft | null;
    if (!user) {
      const saved = readGuestDraft();
      draft = saved;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring from an external store (on-device guest draft) on mount
      if (saved?.inviteCode) { setInviteCode(saved.inviteCode); setInviteMode('have'); }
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
        if (guest.inviteCode) { setInviteCode(guest.inviteCode); setInviteMode('have'); }
        const after = safeLocalPath(guest.redirectAfter);
        if (after) {
          try { sessionStorage.setItem('theralink_post_onboarding_redirect', after); } catch { /* optional */ }
        }
        if (isGuestDraftComplete(guest)) setAutoCompleting(true);
      } else {
        draft = readOnboardingDraft(user.id);
      }
    }
    // Tapping "Sleep" on the landing page should not be forgotten by the time
    // we ask what's on their mind. Answers they already gave always win.
    const fromLink = experienceFromLink(searchParams.get('for'));
    if (fromLink && !draft?.lifeExperiences?.length) setLifeExperiences([fromLink]);
    if (!draft) return;
    if (typeof draft.step === 'number' && draft.step >= 1) setStep(Math.min(draft.step, TOTAL));
    if (draft.mindScreen && MIND_SCREENS.includes(draft.mindScreen) && draft.lifeExperiences?.length) setMindScreen(draft.mindScreen);
    if (typeof draft.firstName === 'string') setFirstName(draft.firstName);
    if (draft.hasTherapist === 'yes' || draft.hasTherapist === 'no') setHasTherapist(draft.hasTherapist);
    if (Array.isArray(draft.goals)) setGoals(draft.goals);
    if (Array.isArray(draft.customGoals)) setCustomGoals(draft.customGoals);
    if (Array.isArray(draft.lifeExperiences) && draft.lifeExperiences.length) setLifeExperiences(draft.lifeExperiences);
    if (draft.focusDetails && typeof draft.focusDetails === 'object') setFocusDetails(draft.focusDetails);
    if (typeof draft.demoAge === 'string') setDemoAge(draft.demoAge);
    if (typeof draft.demoTherapyType === 'string') setDemoTherapyType(draft.demoTherapyType);
    if (typeof draft.demoRegion === 'string') setDemoRegion(draft.demoRegion);
    if (typeof draft.eligibility === 'boolean') setEligibility(draft.eligibility);
    if (draft.therapistInvite && typeof draft.therapistInvite.email === 'string') {
      setInvTherapistName(String(draft.therapistInvite.name ?? '').slice(0, 120));
      setInvTherapistEmail(draft.therapistInvite.email.slice(0, 200));
      setInvNote(String(draft.therapistInvite.note ?? '').slice(0, 280));
      if (draft.therapistInvite.email.trim()) setInviteMode('invite');
    }
  }, [user, authLoading, searchParams]);

  // The therapist they asked to invite, only while "yes, I have a therapist" and a usable email are both there.
  const pendingInvite = hasTherapist === 'yes' && inviteMode === 'invite' && EMAIL_RE.test(invTherapistEmail.trim())
    ? { name: invTherapistName.trim(), email: invTherapistEmail.trim(), note: invNote.trim() }
    : undefined;
  // Only the way they chose counts: a code typed before switching is not used.
  const chosenCode = inviteMode === 'have' ? inviteCode.trim() : '';
  const pendingInviteKey = pendingInvite ? `${pendingInvite.name}|${pendingInvite.email}|${pendingInvite.note}` : '';

  // Quietly autosave as they go — see OnboardingDraft above for why.
  useEffect(() => {
    if (authLoading || draftRestoredRef.current !== (user?.id ?? 'guest')) return;
    const draft = {
      step, mindScreen, firstName, hasTherapist, goals, customGoals, lifeExperiences, focusDetails,
      demoAge, demoTherapyType, demoRegion, eligibility,
      therapistInvite: pendingInvite,
    };
    if (!user) {
      // Nothing typed yet: don't leave an empty draft behind.
      if (!firstName.trim() && step === 1) return;
      writeGuestDraft({ ...draft, inviteCode: chosenCode, savedAt: Date.now() });
      return;
    }
    writeOnboardingDraft(user.id, draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pendingInvite is rebuilt each render; its key carries the same values
  }, [authLoading, chosenCode, user, step, mindScreen, firstName, hasTherapist, goals, customGoals, lifeExperiences, focusDetails, demoAge, demoTherapyType, demoRegion, eligibility, pendingInviteKey]);

  // Detect an invite-link arrival: a stored pending token, or an already
  // attached therapist connection created moments ago at signup.
  useEffect(() => {
    // Guests can arrive from an invite link too (they answer these questions
    // before the account exists), so the invite check runs signed out as well.
    if (authLoading) return;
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
            if (typeof invRow.invited_email === 'string') setInvitedEmail(invRow.invited_email);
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
      if (!user) return;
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
  }, [user, authLoading, t]);

  // Derive step flow — step 3 (invite code) is skipped if hasTherapist === 'no'
  const skipsCode = cameFromInvite || hasTherapist === 'no';
  // Count only the steps this person will see, so 2 is never followed by 4.
  const shownStep = skipsCode && step > 3 ? step - 1 : step;
  const shownTotal = skipsCode ? TOTAL - 1 : TOTAL;
  // Each question starts at its top, however far down the last one was read.
  const toTop = () => window.scrollTo(0, 0);
  const goNext = () => {
    // A mistyped address must not quietly drop the invitation.
    if (step === 3 && inviteMode === 'invite' && invTherapistEmail.trim() && !pendingInvite) {
      setInvEmailWrong(true);
      document.getElementById('onb-therapist-email')?.focus();
      return;
    }
    toTop();
    // Invited people see who they will be connected to, then skip the code step.
    if (step === 4 && mindScreen !== 'first') { setStepDir(1); setMindScreen(mindScreen === 'choose' ? 'more' : 'first'); }
    else if (step === 2 && skipsCode) setStep(4);
    else setStep(step + 1);
  };
  const goBack = () => {
    toTop();
    if (step === 4 && mindScreen !== 'choose') { setStepDir(-1); setMindScreen(mindScreen === 'first' ? 'more' : 'choose'); }
    else if (step === 4 && skipsCode) setStep(2);
    else setStep(step - 1);
  };

  // Nothing written on the optional screen: the button says Skip.
  const nothingAdded = step === 4 && mindScreen === 'more' && !lifeExperiences.some((v) => v.items.some((id) => focusDetails[id.replace(/^custom:/, '')]?.trim()));

  const helpShown = step === 4 && answersNeedHelp(lifeExperiences, mindScreen === 'choose' ? {} : focusDetails);
  // Connecting is optional: until something is filled in, the button offers to skip, quietly.
  const skipsConnecting = step === 3 && !chosenCode && !inviteConnected && !(inviteMode === 'invite' && invTherapistEmail.trim());
  const connectNote = inviteMode === 'invite' ? t('onboarding.step3.nothingSentYet')
    : inviteMode === 'have' && isGuest ? t('onboarding.guest.codeLater')
    : t('onboarding.step3.connectLater', { place: t('common:nav.myTherapist') });

  const skips = skipsConnecting || nothingAdded;
  // Quiet while skipping, and while help or the first step is on screen so that stands out most.
  const quietButton = skips || helpShown || (step === 4 && mindScreen === 'first');

  // A legacy draft may hold an age range; anything but under_18 there is an adult.
  const confirmedAdult = !!demoAge && demoAge !== 'under_18';
  const canNext =
    (step === 1 && firstName.trim().length > 0) ||
    (step === 2 && hasTherapist !== null) ||
    (step === 3) || // invite code optional
    (step === 4 && lifeExperiences.length > 0) || // what's on your mind is required
    // Theralink is for adults only (see Privacy Policy, Children's Privacy).
    (step === 5 && eligibility && confirmedAdult);


  const handleComplete = async () => {
    // Never create or complete an account for someone who said they're under 18.
    if (demoAge === 'under_18' || !demoAge) { setAutoCompleting(false); setStep(TOTAL); return; }
    if (!user) {
      // Answers are kept on this device; the account is created next.
      const next = safeLocalPath(searchParams.get('next'));
      writeGuestDraft({
        step: TOTAL, firstName, hasTherapist, goals, customGoals, lifeExperiences, focusDetails,
        demoAge, demoTherapyType, demoRegion, eligibility,
        therapistInvite: pendingInvite,
        inviteCode: chosenCode, ready: true, redirectAfter: next, savedAt: Date.now(),
      });
      try { localStorage.setItem(ROLE_KEY, 'client'); } catch { /* optional */ }
      navigate(`/auth?mode=signup${invitedEmail ? `&email=${encodeURIComponent(invitedEmail)}` : ''}${next ? `&redirect=${encodeURIComponent(next)}` : ''}`);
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
      if (demoAge && demoAge !== 'adult') profileUpdate.age_range = demoAge;
      if (demoTherapyType) profileUpdate.support_preference = demoTherapyType;
      if (demoRegion) profileUpdate.country = demoRegion;

      finishingRef.current = true;
      const { error } = await supabase
        .from('profiles')
        .update(profileUpdate as any)
        .eq('id', user.id);
      if (error) throw error;

      // Build Today's Focus from these answers now. Home waits for this same
      // request instead of starting a second one, and this screen holds the
      // Theralink loader until it is ready so the tour never shows over a
      // half-loaded plan.
      clearFocusPlanDirty();
      const focusPlanReady: Promise<unknown> = invokeFn('generate-focus-plan', {
        force: true,
        local_hour: new Date().getHours(),
        custom_text: ownWords[0],
        life_experiences: lifeExperiences.flatMap((g) => g.items.filter((id) => !id.startsWith('custom:'))),
        custom_focus_areas: ownWords,
        language: i18n.language,
      }).catch(() => {}).finally(() => setFocusRegenInFlight(null));
      setFocusRegenInFlight(focusPlanReady);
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
      // Invited by a therapist: connect now that the account exists, with no
      // separate "review the invitation" screen. A failure never blocks setup.
      const inviteToken = getPendingInvite();
      if (inviteToken) {
        const outcome = await acceptPendingInvitation(inviteToken);
        if (outcome === 'connected') {
          clearPendingInvite();
          if (postRedirect?.startsWith('/invite/')) postRedirect = null;
          toast({
            title: t('onboarding.connectedToastTitle'),
            description: t('onboarding.connectedToastDescription', { name: invitedTherapistName || t('onboarding.defaultTherapistName') }),
          });
        } else if (outcome === 'full') {
          toast({ title: say("You're not connected yet"), description: say("Your therapist's client list is full right now. They have been told, and your invitation stays open so you can connect once there is room.") });
        } else if (outcome === 'failed') {
          toast({ title: say("You're not connected yet"), description: say('We could not connect you to your therapist just now. Open the link in your invitation email again to connect.') });
        }
      }
      const goingHome = !pendingInvite && (!postRedirect || postRedirect === '/dashboard');
      try {
        sessionStorage.setItem('theralink_welcome_confetti', '1');
        sessionStorage.setItem('theralink_tour_after_confetti', '1');
        if (goingHome) sessionStorage.setItem('theralink_confetti_fired_at', String(Date.now()));
        else sessionStorage.removeItem('theralink_confetti_fired_at');
      } catch { /* non-blocking */ }
      // No confetti or "You're in" toast: many people sign up on a hard day,
      // and Home's welcome card says what happens next.

      // The code is normally redeemed inline on the invite step. This is the
      // safety net for anyone who typed one and pressed straight through.
      if (hasTherapist === 'yes' && !inviteConnected && chosenCode.length > 0) {
        // This is a best-effort safety net, not the main account write
        // above — a failure here (bad code, network blip) must never skip
        // scheduling the redirect below and leave the person stuck on the
        // "taking you to your space" screen with no way forward.
        try {
          const { data } = await supabase.rpc('redeem_invite_code' as any, { _code: chosenCode });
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
      // Home: at least the usual pause, longer until Today's Focus is ready,
      // never more than 12 seconds. Elsewhere: the short pause only.
      const wait = (ms: number) => new Promise<void>((resolve) => { completionTimerRef.current = setTimeout(resolve, ms); });
      const ready = goingHome
        ? Promise.race([Promise.all([focusPlanReady, new Promise<void>((r) => setTimeout(r, 2200))]), new Promise<void>((r) => setTimeout(r, 12000))])
        : wait(900);
      void ready.then(() => {
        if (!mountedRef.current) return;
        if (pendingInvite) {
          // They asked to invite their therapist: show what will be shared, then send once they agree.
          try { sessionStorage.removeItem('theralink_post_onboarding_redirect'); } catch { /* optional */ }
          navigate('/client-sharing-agreement', {
            replace: true,
            state: { therapistName: pendingInvite.name, therapistEmail: pendingInvite.email, note: pendingInvite.note },
          });
        } else if (postRedirect) {
          try { sessionStorage.removeItem('theralink_post_onboarding_redirect'); } catch { /* optional */ }
          navigate(postRedirect, { replace: true });
        } else {
          // The tour's settle time counts from arrival, not from the save.
          try { sessionStorage.setItem('theralink_confetti_fired_at', String(Date.now())); } catch { /* non-blocking */ }
          navigate('/dashboard', { replace: true });
        }
      });
    } catch (e: any) {
      finishingRef.current = false;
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
    const name = firstName.trim().split(' ')[0];
    return (
      <SplashScreen
        branded
        caption={`${t('onboarding.welcome')}${name ? ` ${name}` : ''}`}
        subcaption={t('onboarding.takingYouToYourSpace')}
      />
    );
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="relative min-h-screen bg-background lg:flex"
    >
      {/* The one Back on this page: a step back, or home from the first step. */}
      {(isGuest || step > 1) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute start-4 top-4 z-50 rounded-full bg-background/80 text-foreground backdrop-blur-sm hover:bg-background"
          onClick={() => (step > 1 ? goBack() : navigate('/'))}
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          {t('onboarding.back')}
        </Button>
      )}
      <div className="absolute end-4 top-4 z-50 rounded-full bg-background/80 backdrop-blur-sm">
        <LanguageSelector />
      </div>

      {/* Each step has its own calm photo: across the top on phones and
          tablets, down the side on computers. It starts on the sign-in
          page's kind of photo so arriving feels continuous. */}
      <div className="on-photo relative h-[216px] shrink-0 overflow-hidden [@media(min-height:640px)]:h-[248px] lg:sticky lg:top-0 lg:!h-screen lg:w-[460px]">
        <AnimatePresence initial={false}>
          <motion.img
            key={step}
            src={STEP_PHOTOS[step - 1] ?? riverPhoto}
            alt=""
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.9, ease: CALM_EASE }, scale: { duration: 7, ease: CALM_EASE } }}
            className="absolute inset-0 h-full w-full object-cover object-[center_40%]"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/50 to-foreground/45" aria-hidden="true" />
        <p className="absolute inset-x-0 top-16 text-center font-display text-[32px] leading-none tracking-tight text-background [@media(min-height:640px)]:top-[88px] [@media(min-height:640px)]:text-[40px]">Theralink</p>
        <div className="absolute inset-x-6 bottom-12 mx-auto max-w-md space-y-2 lg:hidden">
          <p className="text-sm font-semibold text-background">{t('onboarding.stepOf', { step: shownStep, total: shownTotal })}</p>
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: shownTotal }).map((_, i) => (
              <div key={i} className="h-[5px] flex-1 overflow-hidden rounded-full bg-background/40">
                <span className="block h-full origin-left rounded-full bg-background transition-transform duration-1000 ease-[cubic-bezier(0.25,0.8,0.25,1)] rtl:origin-right" style={{ transform: `scaleX(${i < shownStep ? 1 : 0})` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="relative z-10 -mt-7 flex-1 rounded-t-[28px] bg-background px-6 pb-8 pt-8 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:py-20">
      <div className="max-w-md mx-auto w-full">
        {/* Progress (larger screens, beside the photo panel) */}
        <div className="mb-8 hidden space-y-2.5 lg:block">
          <p className="text-[15px] text-foreground/80">{t('onboarding.stepOf', { step: shownStep, total: shownTotal })}</p>
          <div className="flex gap-1">
            {Array.from({ length: shownTotal }).map((_, i) => (
              <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="block h-full origin-left rounded-full bg-forest transition-transform duration-1000 ease-[cubic-bezier(0.25,0.8,0.25,1)]" style={{ transform: `scaleX(${i < shownStep ? 1 : 0})` }} />
              </div>
            ))}
          </div>
        </div>

        <div>

          <AnimatePresence mode="wait" custom={stepDir}>
            {step === 1 && (
              <motion.div key="s1" {...stepMotion} custom={stepDir} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step1.heading" t={t} components={{ 1: <em className="text-gold-ink not-italic italic" /> }} />
                </h2>
                <div className="space-y-2">
                  <Label htmlFor="onb-first-name">{t('onboarding.step1.firstNameLabel')}</Label>
                  <Input id="onb-first-name" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder={t('onboarding.step1.firstNamePlaceholder')} maxLength={40} autoFocus={HAS_KEYBOARD} enterKeyHint="next" onKeyDown={(e) => { if (e.key === 'Enter' && canNext && !e.nativeEvent.isComposing) goNext(); }} className="h-[54px] rounded-full px-5 text-[17px] md:text-[17px]" />
                  <p className="ps-1 text-sm text-muted-foreground">{t('onboarding.step1.firstNameHelper')}</p>
                </div>
                <p className="ps-1 text-[15px] text-muted-foreground">
                  {t('onboarding.step1.dangerLine', 'In danger right now?')}{' '}
                  <Link to="/get-help" className="inline-block rounded py-2.5 font-semibold text-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t('onboarding.step1.dangerLink', 'Get help now')}</Link>
                </p>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" {...stepMotion} custom={stepDir} className="space-y-5">
                {cameFromInvite ? (
                  <>
                    <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                      {withParts(say("You'll be connected with <em>{{name}}</em>", { name: invitedTherapistName }), { em: (words) => <em className="text-gold-ink italic">{words}</em> })}
                    </h2>
                    <div className="space-y-3 rounded-2xl border border-primary/30 bg-primary/5 p-5 text-[15px] leading-relaxed text-foreground">
                      <p>{say('{{invitedTherapistName}} invited you to Theralink. As soon as your account is created you are connected, with nothing else to accept.', { invitedTherapistName })}</p>
                      <p className="text-muted-foreground">{say('You choose what they see. Your entries stay private unless you share them, and you can disconnect at any time from My therapist.')}</p>
                    </div>
                  </>
                ) : (
                <>
                <h2 id="onb-therapist-question" className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step2.heading" t={t} components={{ 1: <em className="text-gold-ink not-italic italic" /> }} />
                </h2>
                <p className="!mt-3 text-base leading-relaxed text-muted-foreground">{t('onboarding.step2.lead')}</p>
                <div className="grid grid-cols-1 gap-2" role="group" aria-labelledby="onb-therapist-question">
                  {[
                    { id: 'yes', label: t('onboarding.step2.yes') },
                    { id: 'no', label: t('onboarding.step2.notYet') },
                  ].map((opt, i) => (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={hasTherapist === opt.id}
                      onClick={() => setHasTherapist(opt.id as 'yes' | 'no')}
                      style={{ '--i': i } as CSSProperties}
                      className={cn(
                        'tl-opt-in flex min-h-16 items-center justify-between gap-3 rounded-2xl border text-[16px] font-medium font-sans text-start px-5 transition-[color,background-color,border-color,transform] duration-300 active:scale-[0.99]',
                        hasTherapist === opt.id ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                      )}
                    >
                      {opt.label}
                      {hasTherapist === opt.id && <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
                    </button>
                  ))}
                </div>
                </>
                )}
              </motion.div>
            )}

            {step === 3 && hasTherapist === 'yes' && (
              <motion.div key="s3" {...stepMotion} custom={stepDir} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step3.heading" t={t} components={{ 1: <em className="text-gold-ink not-italic italic" /> }} />
                </h2>

                <p className="!mt-3 text-base leading-relaxed text-muted-foreground">{t('onboarding.step3.lead')}</p>

                <div className="space-y-2" role="group" aria-label={t('onboarding.step3.chooseHow')}>
                  {([
                    { id: 'have', label: t('onboarding.step3.haveInviteLink') },
                    { id: 'invite', label: t('onboarding.step3.inviteMyTherapist') },
                  ] as const).map((opt, i) => (
                    <div key={opt.id}>
                      <button
                        type="button"
                        aria-pressed={inviteMode === opt.id}
                        onClick={() => setInviteMode(opt.id)}
                        style={{ '--i': i } as CSSProperties}
                        className={cn(
                          'tl-opt-in flex min-h-16 w-full items-center justify-between gap-3 rounded-2xl border px-5 py-3 text-start text-base font-medium transition-[color,background-color,border-color,transform] duration-300 active:scale-[0.99]',
                          inviteMode === opt.id ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                        )}
                      >
                        {opt.label}
                        {inviteMode === opt.id && <Check className="h-5 w-5 shrink-0" aria-hidden="true" />}
                      </button>
                      {/* What they need opens right under the way they chose. */}
                      {inviteMode === opt.id && (
                        <div className="pb-3 pt-4">
                          {opt.id === 'have' ? (
                              isGuest ? (
                                <div className="space-y-2">
                                  <Label htmlFor="guest-invite-code">{t('onboarding.step3.inviteLinkLabel')}</Label>
                                  <Input
                                    id="guest-invite-code"
                                    value={inviteCode}
                                    onChange={(e) => setInviteCode(e.target.value.slice(0, 300))}
                                    autoComplete="off"
                                    maxLength={300}
                                  />
                                </div>
                              ) : (
                                <InviteCodeRedeemer
                                  label={t('onboarding.step3.inviteLinkLabel')}
                                  helper=""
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
                              )
                          ) : (
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="onb-therapist-name">{t('onboarding.step3.therapistNameLabel')}</Label>
                                  <Input id="onb-therapist-name" value={invTherapistName} onChange={(e) => setInvTherapistName(e.target.value)} placeholder={t('onboarding.step3.therapistNamePlaceholder')} maxLength={120} />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="onb-therapist-email">{t('onboarding.step3.therapistEmailLabel')}</Label>
                                  <Input id="onb-therapist-email" type="email" inputMode="email" autoComplete="off" value={invTherapistEmail} onChange={(e) => { setInvTherapistEmail(e.target.value); setInvEmailWrong(false); }} aria-invalid={invEmailWrong} aria-describedby={invEmailWrong ? 'onb-therapist-email-wrong' : undefined} placeholder={t('onboarding.step3.therapistEmailPlaceholder')} maxLength={200} />
                                  {invEmailWrong && <p id="onb-therapist-email-wrong" role="alert" className="text-sm text-destructive">{t('onboarding.step3.invalidEmailDescription')}</p>}
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="onb-therapist-note">{t('onboarding.step3.personalNoteLabel')} <span className="text-muted-foreground font-normal">{t('onboarding.step3.optional')}</span></Label>
                                  <Input id="onb-therapist-note" value={invNote} onChange={(e) => setInvNote(e.target.value)} placeholder={t('onboarding.step3.personalNotePlaceholder')} maxLength={280} />
                                </div>
                              </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 4 && mindScreen === 'choose' && (
              <motion.div key="s5life" {...stepMotion} custom={stepDir}>
                <LifeExperienceStep value={lifeExperiences} onChange={setLifeExperiences} />
              </motion.div>
            )}

            {step === 4 && mindScreen === 'more' && (
              <motion.div key="s5more" {...stepMotion} custom={stepDir}>
                <LifeExperienceMore value={lifeExperiences} details={focusDetails} onDetailsChange={setFocusDetails} />
              </motion.div>
            )}

            {step === 4 && mindScreen === 'first' && (
              <motion.div key="s5first" {...stepMotion} custom={stepDir}>
                <FirstStep name={firstName} value={lifeExperiences} needsHelp={helpShown} />
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="s8" {...stepMotion} custom={stepDir} className="space-y-5">
                <h2 className="font-display text-[34px] text-foreground leading-[1.1] tracking-tight">
                  <Trans i18nKey="onboarding.step7.heading" t={t} components={{ 1: <em className="text-gold-ink not-italic italic" /> }} />
                </h2>
                <ul className="space-y-3 rounded-3xl border border-card-border bg-card p-5">
                  {(['private', 'therapist', 'safe'] as const).map((k) => (
                    <li key={k} className="flex items-start gap-3 text-[14.5px] leading-snug text-foreground">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest/10 text-forest" aria-hidden="true">
                        {k === 'safe' ? <Lock className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                      </span>
                      <span>{t(`onboarding.step7.points.${k}`)}</span>
                    </li>
                  ))}
                </ul>

                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-medium text-foreground">{t('onboarding.step7.ageQuestion', 'How old are you?')}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { id: 'adult', label: t('onboarding.step7.ageAdult', "I'm 18 or over") },
                      { id: 'under_18', label: t('onboarding.step7.ageUnder18', "I'm under 18") },
                    ] as const).map((opt) => {
                      const selected = opt.id === 'adult' ? confirmedAdult : demoAge === 'under_18';
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setDemoAge(opt.id)}
                          className={`min-h-12 rounded-2xl border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selected ? 'border-forest bg-forest text-forest-foreground' : 'border-card-border bg-card text-foreground hover:border-forest/50'}`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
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

          {/* The long steps keep the button in reach while scrolling; on the
              short ones it follows the answer, so it can never cover it. */}
          <div className={cn('mt-8', step >= 4 && !(step === 4 && mindScreen === 'first') && 'sticky bottom-0 z-10 -mx-6 bg-background/95 px-6 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-0 lg:backdrop-blur-none')}>
            {step < TOTAL ? (
              <Button onClick={goNext} disabled={!canNext} className={cn(MAIN_BUTTON, quietButton && 'border border-card-border bg-card text-foreground hover:bg-card hover:border-primary/40')}>
                {skips ? t('common:inviteCodeRedeemer.skipForNow') : t('onboarding.continue')}
              </Button>
            ) : (
              <Button onClick={handleComplete} disabled={!canNext || submitting} className={MAIN_BUTTON}>
                {submitting ? t('onboarding.settingUp') : isGuest ? t('onboarding.guest.createAccount', 'Create my account') : t('onboarding.enterTheralink')}
              </Button>
            )}
          </div>
          {(isGuest || step === 3) && (
            <p className="mt-3 text-balance text-center text-sm text-muted-foreground">{step === 3 ? connectNote : t('onboarding.guest.storedNote')}</p>
          )}

          {isGuest && step === 1 && (
            <p className="mt-4 text-center text-[15px] text-muted-foreground">
              {t('signup.hasAccount')}{' '}
              <Link to="/auth" className="inline-block rounded py-2.5 font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {t('login.submit')}
              </Link>
            </p>
          )}
          {!isGuest && (
            <p className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t('onboarding.signOutConfirm'))) void signOut();
                }}
                className="min-h-11 rounded px-3 text-[15px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t('onboarding.signOut')}
              </button>
            </p>
          )}
        </div>
      </div>
      </div>
    </motion.main>
  );
}
