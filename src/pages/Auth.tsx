import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { readGuestDraft } from '@/lib/guestOnboarding';
import { Trans, useTranslation } from 'react-i18next';
import { Mail, Lock, ArrowRight, Eye, EyeOff, ArrowLeft, CheckCircle, Users, BookOpenCheck } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { lovable } from '@/integrations/lovable/index';
import { Checkbox } from '@/components/ui/checkbox';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import authForestLake from '@/assets/auth-forest-lake.webp';
import authMistyRiver from '@/assets/auth-misty-river.webp';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SplashScreen } from '@/components/SplashScreen';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useAnalytics } from '@/hooks/useAnalytics';
import { CheckInbox } from '@/components/auth/CheckInbox';
import { LanguageSelector } from '@/components/LanguageSelector';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { captureAttribution, recordAttributionForCurrentUser } from '@/lib/signupAttribution';
import { CLIENT_TERMS_VERSION } from '@/lib/legalVersion';
import { safeAuthDestination } from '@/lib/authDestination';
import { classifySignInFailure } from '@/lib/signInFailure';
import { useSay, withParts } from '@/i18n/plain';
import { loadAllEnglish } from '@/i18n';
import { appLanguageOf, withEmailLanguage } from '@/lib/languages';
import { cn } from '@/lib/utils';

const authField = 'h-[52px] rounded-full px-5 placeholder:not-italic md:text-base';

interface QuestionnaireResponses {
  intentReasons: string[];
  copingPatterns: string[];
  intensityLevel: string;
  supportGoals: string[];
  supportPreference: string;
  energyLevel: string;
  additionalContext: string;
}

const FORM_ERRORS = {
  email: 'Please enter a valid email address',
  short: 'Password must be at least 6 characters',
  mismatch: "Passwords don't match",
};

const authSchema = z.object({
  email: z.string().trim().email(FORM_ERRORS.email),
  password: z.string().min(6, FORM_ERRORS.short),
});

const emailSchema = z.object({
  email: z.string().trim().email(FORM_ERRORS.email),
});

const passwordSchema = z.object({
  password: z.string().min(6, FORM_ERRORS.short),
  confirmPassword: z.string().min(6, FORM_ERRORS.short),
}).refine((data) => data.password === data.confirmPassword, {
  message: FORM_ERRORS.mismatch,
  path: ["confirmPassword"],
});

type AuthMode = 'login' | 'signup' | 'reset' | 'update-password';

const QUESTIONNAIRE_KEY = 'theralink_presignup_responses';
const REFERRAL_CODE_KEY = 'theralink_referral_code';

const OAUTH_PENDING_KEY = 'theralink_oauth_pending';

export default function Auth() {
  const say = useSay();
  usePageMeta(PAGE_META.auth);
  const { t, i18n } = useTranslation('auth');
  const BRAND_FEATURES = [
    { icon: Lock, title: t('authPage.brandFeatures.privateSafe.title'), desc: t('authPage.brandFeatures.privateSafe.desc') },
    { icon: BookOpenCheck, title: t('authPage.brandFeatures.evidenceBased.title'), desc: t('authPage.brandFeatures.evidenceBased.desc') },
    { icon: Users, title: t('authPage.brandFeatures.communitySupport.title'), desc: t('authPage.brandFeatures.communitySupport.desc') },
  ];
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(
    searchParams.get('mode') === 'signup' ? 'signup' : searchParams.get('mode') === 'reset' ? 'reset' : 'login'
  );
  // Resume-signup links (from the abandoned-signup reminder email) carry the
  // email the person already entered, so they only need to set a password.
  const [email, setEmail] = useState(() => (searchParams.get('email') || '').trim().slice(0, 254));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string; terms?: string }>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [referralCode] = useState(() => localStorage.getItem(REFERRAL_CODE_KEY) || '');
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [checkingMfa, setCheckingMfa] = useState(false);
  // The first screen only offers Google, Apple or email. Invite links that
  // already carry an email go straight to the email form.
  const [showEmail, setShowEmail] = useState(() => !!searchParams.get('email'));

  const { signIn, signUp, verifyMfa, user, userRole, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { track } = useAnalytics();

  useEffect(() => {
    captureAttribution();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      // Recovery links may still land here in edge cases (old emails, cached
      // redirects). Punt to the dedicated reset page so the user isn't dropped
      // into the dashboard by the authenticated redirect.
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/reset-password' + window.location.search + window.location.hash, { replace: true });
        return;
      }
      if (event === 'SIGNED_IN') {
        // Deferred so database work never runs inside the sign-in callback.
        setTimeout(() => { void recordAttributionForCurrentUser(); }, 0);
      }
    });
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const hasRecoveryHash = hashParams.get('type') === 'recovery';
    const hasRecoveryCode = new URLSearchParams(window.location.search).has('code');
    if (hasRecoveryHash || hasRecoveryCode) {
      navigate('/reset-password' + window.location.search + window.location.hash, { replace: true });
    }
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const stored = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (stored) {
      try { JSON.parse(stored); } catch { localStorage.removeItem(QUESTIONNAIRE_KEY); }
    }
  }, []);

  // (signup guardrails removed — normal signup flow)

  // If someone types a valid email into the signup form and never finishes,
  // record it (debounced, fire-and-forget) so a one-time reminder email with
  // a direct resume link can go out later. Never blocks or surfaces errors
  // to the person signing up.
  useEffect(() => {
    if (mode !== 'signup') return;
    if (!emailSchema.safeParse({ email }).success) return;
    const t = setTimeout(() => {
      supabase.functions.invoke('record-partial-signup', { body: { email, language: appLanguageOf(i18n.language) } }).catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [mode, email, i18n.language]);

  // If account details are still not back well after signing in, move on to
  // the dashboard: its own guard keeps waiting, then offers Try again, rather
  // than leaving the sign-in form sitting there looking frozen.
  useEffect(() => {
    if (authLoading || !user || profile || checkingMfa || mfaFactorId || mode === 'update-password') return;
    const t = window.setTimeout(() => {
      const redirectParam = searchParams.get('redirect') || sessionStorage.getItem('theralink_oauth_redirect');
      const safe = safeAuthDestination(redirectParam) || '/dashboard';
      navigate(safe, { replace: true });
    }, 12000);
    return () => window.clearTimeout(t);
  }, [authLoading, user, profile, checkingMfa, mfaFactorId, mode, navigate, searchParams]);

  const processReferralCode = async (userId: string) => {
    const code = referralCode || localStorage.getItem(REFERRAL_CODE_KEY);
    if (!code) return;
    try {
      const { error } = await supabase.functions.invoke('track-referral', {
        body: { referralCode: code, referredUserId: userId }
      });
      if (!error) toast({ title: t('referral.welcomeBonusTitle'), description: t('referral.welcomeBonusDescription') });
      localStorage.removeItem(REFERRAL_CODE_KEY);
    } catch (error) {
      console.error('Failed to process referral:', error);
      localStorage.removeItem(REFERRAL_CODE_KEY);
    }
  };

  useEffect(() => {
    let cancelled = false;
    if (!authLoading && user && !checkingMfa && !mfaFactorId && mode !== 'update-password') {
      if (profile !== null) {
        const storedRef = localStorage.getItem(REFERRAL_CODE_KEY);
        if (storedRef && !profile.onboarding_completed) processReferralCode(user.id);

        const redirectParam = searchParams.get('redirect') || sessionStorage.getItem('theralink_oauth_redirect');
        const safeRedirect = safeAuthDestination(redirectParam);
        if (safeRedirect && !profile.onboarding_completed) sessionStorage.setItem('theralink_post_onboarding_redirect', safeRedirect);

        // Check therapist application status — applicants bypass client onboarding
        (async () => {
          // Time-boxed: a stalled lookup used to leave the screen frozen
          // after signing in. On failure, carry on with normal routing; the
          // therapist screens re-check the application themselves.
          let app: { status: string } | null = null;
          try {
            const res = await Promise.race([
              supabase
                .from('therapist_applications')
                .select('status')
                .eq('user_id', user.id)
                .order('submitted_at', { ascending: false })
                .limit(1)
                .maybeSingle(),
              new Promise<null>((r) => setTimeout(() => r(null), 6000)),
            ]);
            app = (res as { data: { status: string } | null } | null)?.data ?? null;
          } catch { /* fall through to role-based routing */ }
          if (cancelled) return;

          if (app) {
            if (app.status === 'approved') {
              navigate(safeRedirect || '/therapist', { replace: true });
              return;
            }
            // pending or rejected → status screen, skip client onboarding
            navigate('/therapist-pending', { replace: true });
            return;
          }

          // Therapist invitation recipients must return straight to the invite
          // flow after auth so the token can auto-connect them before any
          // normal onboarding routing runs.
          if (safeRedirect?.startsWith('/invite/')) {
            navigate(safeRedirect, { replace: true });
            return;
          }

          // No therapist application — branch on role intent
          if (profile.onboarding_completed) {
            navigate(safeRedirect || (userRole === 'therapist' || userRole === 'admin' ? '/therapist' : '/dashboard'), { replace: true });
          } else {
            if (safeRedirect) sessionStorage.setItem('theralink_post_onboarding_redirect', safeRedirect);
            const intent = (profile as any).intent_role || localStorage.getItem('theralink_role_intent');
            if (!intent) navigate('/role-select', { replace: true });
            else if (intent === 'therapist') navigate('/therapist/onboarding', { replace: true });
            else navigate('/onboarding', { replace: true });
          }
        })();
      }
    }
    return () => { cancelled = true; };
  }, [user, userRole, profile, authLoading, navigate, mode, searchParams, checkingMfa, mfaFactorId]);

  const validateForm = () => {
    try {
      if (mode === 'reset') emailSchema.parse({ email });
      else if (mode === 'update-password') passwordSchema.parse({ password, confirmPassword });
      else if (mode === 'login') z.object({ email: emailSchema.shape.email, password: z.string().min(1) }).parse({ email, password });
      else authSchema.parse({ email, password });
      if (mode === 'signup' && !agreedToTerms) {
        // Every other submission failure in this form (invalid MFA code, a
        // failed sign-up call) surfaces a toast — this was the one silent
        // path: the button just does nothing but add a small line of text
        // under the checkbox, easy to miss, which reads as "signup is
        // broken" rather than "you forgot to check a box."
        setErrors({ terms: t('authPage.mustAgreeToTerms') });
        toast({ title: t('authPage.mustAgreeToTerms'), variant: 'destructive' });
        document.getElementById('agree-to-terms')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      }
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { email?: string; password?: string; confirmPassword?: string } = {};
        error.issues.forEach((err) => {
          if (err.path[0] === 'email') fieldErrors.email = t('errors.invalidEmail');
          if (err.path[0] === 'password') fieldErrors.password = t('errors.passwordTooShort');
          if (err.path[0] === 'confirmPassword') fieldErrors.confirmPassword = t('errors.passwordsMismatch');
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const syncQuestionnaireToProfile = async (userId: string) => {
    const stored = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (!stored) return;
    try {
      const responses: QuestionnaireResponses = JSON.parse(stored);
      const { error } = await supabase.from('profiles').update({
        intent_reasons: responses.intentReasons,
        coping_patterns: responses.copingPatterns,
        intensity_level: responses.intensityLevel,
        support_goals: responses.supportGoals,
        support_preference: responses.supportPreference,
        energy_level: responses.energyLevel,
        additional_context: responses.additionalContext,
      }).eq('id', userId);
      // Only clear the draft once it's actually landed — a failed write
      // here (RLS denial, the profile row not existing yet) would
      // otherwise discard the whole pre-signup questionnaire with no way
      // to retry it.
      if (error) {
        console.error('Failed to sync questionnaire responses:', error);
      } else {
        localStorage.removeItem(QUESTIONNAIRE_KEY);
      }
    } catch (error) {
      console.error('Failed to sync questionnaire responses:', error);
    }
  };

  const [formError, setFormError] = useState<string | null>(null);
  // After a wrong password the form keeps only what helps: the message, Forgot
  // password, and a sign-in link, which also works for accounts made with
  // Google or Apple that have no password to type.
  const [credentialsFailed, setCredentialsFailed] = useState(false);
  // A new key each time, so screen readers hear the message again.
  const [failedTries, setFailedTries] = useState(0);
  // A sign-in link works for every account, including ones made with Google
  // or Apple that have no password. The reply is the same whether or not an
  // account exists, so this never reveals who uses Theralink.
  const [linkSentTo, setLinkSentTo] = useState<string | null>(null);
  const [sendingLink, setSendingLink] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const sendSignInLink = async () => {
    const address = email.trim();
    if (!emailSchema.shape.email.safeParse(address).success) {
      setErrors((prev) => ({ ...prev, email: t('errors.invalidEmail', { defaultValue: 'Enter a valid email address.' }) }));
      emailRef.current?.focus();
      return;
    }
    setSendingLink(true);
    setFormError(null);
    setCredentialsFailed(false);
    const dest = safeAuthDestination(searchParams.get('redirect'));
    if (dest) sessionStorage.setItem('theralink_oauth_redirect', dest);
    const { error } = await supabase.auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: false, emailRedirectTo: withEmailLanguage(`${window.location.origin}/auth`, i18n.language) },
    });
    setSendingLink(false);
    const failure = error ? classifySignInFailure(error) : null;
    if (failure === 'rate-limit' || failure === 'network') {
      setFormError(failure === 'rate-limit'
        ? t('errors.signInRateLimit', { defaultValue: 'Too many sign-in attempts. Please wait a few minutes before trying again.' })
        : t('errors.signInConnection', { defaultValue: 'Sign-in could not connect. Check your connection and try again shortly.' }));
      return;
    }
    setLinkSentTo(address);
  };
  // Coming back from Google/Apple, the session lands a moment after the page
  // does. Hold the branded loading screen for that moment so the sign-in
  // form never flashes in between.
  const [oauthReturning, setOauthReturning] = useState(() => {
    try {
      const started = Number(sessionStorage.getItem(OAUTH_PENDING_KEY) || 0);
      return started > 0 && Date.now() - started < 3 * 60_000;
    } catch { return false; }
  });
  // Fetch the next screen while the account loads, not after it.
  const arriving = oauthReturning || !!user;
  useEffect(() => {
    if (!arriving) return;
    void Promise.allSettled([loadAllEnglish(), import('@/pages/Dashboard'), import('@/pages/Onboarding')]);
  }, [arriving]);
  useEffect(() => {
    if (!oauthReturning) return;
    const clear = () => { try { sessionStorage.removeItem(OAUTH_PENDING_KEY); } catch { /* ignore */ } };
    if (user) { clear(); return; }
    const timer = window.setTimeout(() => { clear(); setOauthReturning(false); }, 5000);
    return () => window.clearTimeout(timer);
  }, [oauthReturning, user]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (mfaFactorId) {
      if (!/^\d{6}$/.test(mfaCode)) {
        toast({ title: t('authPage.mfa.enterSixDigitCode'), variant: 'destructive' });
        return;
      }
      setLoading(true);
      const { error } = await verifyMfa(mfaFactorId, mfaCode);
      setLoading(false);
      if (error) {
        toast({ title: t('authPage.mfa.codeNotAccepted'), description: t('authPage.mfa.checkAuthenticatorApp'), variant: 'destructive' });
      } else {
        setMfaFactorId(null);
      }
      return;
    }
    if (!validateForm()) return;
    setLoading(true);
    try {
      if (mode === 'update-password') {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          toast({ title: t('errors.generic'), description: error.message, variant: 'destructive' });
        } else {
          setPasswordUpdated(true);
          toast({ title: t('updatePassword.success.title'), description: t('updatePassword.success.message') });
        }
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: withEmailLanguage(`${window.location.origin}/reset-password`, i18n.language),
        });
        if (error) {
          const failure = classifySignInFailure(error);
          setFormError(failure === 'rate-limit' ? t('errors.rateLimited.description')
            : failure === 'network' ? say('Please check your connection and try again.')
            : t('errors.generic'));
        } else {
          setResetSent(true);
          toast({ title: t('reset.success.title'), description: t('reset.success.message') });
        }
      } else if (mode === 'signup') {
        track({ eventName: 'signup_started' });
        const { error, data } = await signUp(email.trim(), password);
        if (error) {
          const failure = classifySignInFailure(error);
          const rateLimited = failure === 'rate-limit' || /rate limit/i.test(error.message);
          toast({
            title: error.message.includes('already registered')
              ? t('errors.emailInUse')
              : rateLimited
                ? t('errors.signUpBusyTitle', { defaultValue: 'Please try again in a minute' })
                : t('errors.generic'),
            description: rateLimited
              ? t('errors.signUpBusy', { defaultValue: 'We are sending a lot of sign-up emails right now. Wait a minute and try again, or continue with Google or Apple.' })
              : error.message,
            variant: 'destructive',
          });
        } else {
          track({ eventName: 'signup_completed' });
          if (data?.user?.id) {
            await syncQuestionnaireToProfile(data.user.id);
            try {
              await (supabase as any).from('legal_acceptances').insert({
                user_id: data.user.id,
                kind: 'client_terms',
                version: CLIENT_TERMS_VERSION,
              });
            } catch {
              // Best-effort compliance record — never block a successful signup on this.
            }
          }
          const redirectParam = safeAuthDestination(searchParams.get('redirect'));
          if (redirectParam) {
            sessionStorage.setItem('theralink_post_onboarding_redirect', redirectParam);
          }
          if (!(data as { session?: unknown } | undefined)?.session) {
            // Real address required: the account only opens after the link
            // in the confirmation email is clicked.
            setConfirmEmailSentTo(email.trim());
          } else {
            toast({ title: t('signup.success.title', { defaultValue: 'Account created' }), description: t('signup.success.message', { defaultValue: 'Welcome to Theralink.' }) });
          }
        }
      } else {
        setCheckingMfa(true);
        const { error, mfaRequired, factorId } = await signIn(email.trim(), password);
        if (error) {
          const failure = classifySignInFailure(error);
          // One message, beside the boxes: a wrong password shows under the
          // password, anything else above the button.
          setCredentialsFailed(failure === 'credentials');
          if (failure === 'credentials') setFailedTries((n) => n + 1);
          else setFormError(failure === 'confirmation'
            ? t('errors.confirmEmailFirst', { defaultValue: 'Please confirm your email using the link sent when you signed up, then try again.' })
            : failure === 'rate-limit'
              ? t('errors.signInRateLimit', { defaultValue: 'Too many sign-in attempts. Please wait a few minutes before trying again.' })
              : failure === 'network'
                ? t('errors.signInConnection', { defaultValue: 'Sign-in could not connect. Check your connection and try again shortly.' })
                : t('errors.generic'));
        } else if (mfaRequired && factorId) {
          setMfaFactorId(factorId);
          setMfaCode('');
        } else {
          if (!rememberMe) localStorage.setItem('theralink_session_only', 'true');
          else localStorage.removeItem('theralink_session_only');
        }
        setCheckingMfa(false);
      }
    } catch {
      setCheckingMfa(false);
      setFormError(t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  const [oauthLoading, setOauthLoading] = useState<null | 'google' | 'apple'>(null);
  const [confirmEmailSentTo, setConfirmEmailSentTo] = useState<string | null>(null);
  // If the person cancels the Google/Apple window or presses back, the page
  // comes back into view with no session — re-enable the buttons.
  useEffect(() => {
    if (!oauthLoading) return;
    const reset = () => {
      if (document.visibilityState !== 'visible') return;
      try { sessionStorage.removeItem(OAUTH_PENDING_KEY); } catch { /* ignore */ }
      setOauthLoading(null);
    };
    const t = window.setTimeout(() => {
      window.addEventListener('focus', reset);
      window.addEventListener('pageshow', reset);
      document.addEventListener('visibilitychange', reset);
    }, 800);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('focus', reset);
      window.removeEventListener('pageshow', reset);
      document.removeEventListener('visibilitychange', reset);
    };
  }, [oauthLoading]);
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setOauthLoading(null); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);
  const requireTermsForSignup = () => {
    if (mode === 'signup' && !agreedToTerms) {
      setErrors((prev) => ({ ...prev, terms: t('authPage.mustAgreeToTerms') }));
      toast({ title: t('authPage.mustAgreeToTerms'), variant: 'destructive' });
      return false;
    }
    return true;
  };

  const handleOAuth = async (provider: 'google' | 'apple') => {
    // Google/Apple can create a brand-new account, so terms are required in
    // both modes before the provider window opens.
    if (!requireTermsForSignup()) return;
    setOauthLoading(provider);
    try { sessionStorage.setItem(OAUTH_PENDING_KEY, String(Date.now())); } catch { /* ignore */ }
    const dest = safeAuthDestination(searchParams.get('redirect'));
    if (dest) sessionStorage.setItem('theralink_oauth_redirect', dest);
    else sessionStorage.removeItem('theralink_oauth_redirect');
    localStorage.removeItem('theralink_session_only');
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (result.error) {
      try { sessionStorage.removeItem(OAUTH_PENDING_KEY); } catch { /* ignore */ }
      setOauthLoading(null);
      toast({
        title: t('authPage.oauthErrorTitle', { defaultValue: 'Could not sign you in' }),
        description: t('authPage.oauthErrorDesc', { defaultValue: 'Please try again, or use your email and password.' }),
        variant: 'destructive',
      });
      return;
    }
    if (result.redirected) return;
    setOauthLoading(null);
  };

  // New clients answer onboarding (steps 1-7) before an account exists, so
  // sign-up is only offered once those answers are saved on this device.
  useEffect(() => {
    if (mode !== 'signup' || authLoading || user) return;
    if (readGuestDraft()?.ready) return;
    if (searchParams.get('redirect') || searchParams.get('role') || searchParams.get('email')) return;
    let intent: string | null = null;
    try { intent = localStorage.getItem('theralink_role_intent'); } catch { /* optional */ }
    if (intent === 'therapist') return;
    navigate('/onboarding', { replace: true });
  }, [mode, authLoading, user, searchParams, navigate]);

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    setErrors({});
    setFormError(null);
    setCredentialsFailed(false);
    setLinkSentTo(null);
    setResetSent(false);
    setPasswordUpdated(false);
  };

  // Signed in and on the way to the right screen: show the calm branded
  // loader instead of the idle form, which made sign-in look frozen.
  // One tidy line for clients; the Therapist Agreement is only shown to
  // people signing up as a therapist.
  const signingUpAsTherapist = searchParams.get('role') === 'therapist' || (() => {
    try { return localStorage.getItem('theralink_role_intent') === 'therapist'; } catch { return false; }
  })();
  const termsLink = 'font-medium text-primary hover:underline underline-offset-2';
  const termsLabel = (
    <Trans
      t={t}
      i18nKey={signingUpAsTherapist ? 'authPage.termsAgreementTherapist' : 'authPage.termsAgreementClient'}
      components={{
        terms: <Link to="/terms" className={termsLink} />,
        privacy: <Link to="/privacy-policy" className={termsLink} />,
        aup: <Link to="/acceptable-use" className={termsLink} />,
        therapistAgreement: <Link to="/therapist-agreement" className={termsLink} />,
      }}
    />
  );

  // One mark for the whole wait, including while someone is known but their
  // account is still loading: that gap used to flash the sign-in form at
  // people coming back from Google.
  const choosingPassword = mode === 'update-password' || mode === 'reset';
  const onTheWayIn = !!user && !checkingMfa && !mfaFactorId && !choosingPassword;
  if (onTheWayIn || (!user && (authLoading || oauthReturning))) {
    return <SplashScreen branded />;
  }

  if (passwordUpdated) {
    return (
      <div className="auth-page min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="font-display font-light text-2xl tracking-tight text-foreground">Thera<span className="text-primary">link</span></span>
            </Link>
            <Card className="border-border shadow-medium animate-scale-in">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
                <CardTitle className="font-display font-light text-2xl">{t('updatePassword.success.title')}</CardTitle>
                <CardDescription>{t('updatePassword.success.message')}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="hero" className="w-full" onClick={() => navigate('/dashboard')}>
                  {t('continue', { ns: 'common', defaultValue: 'Continue to Dashboard' })}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (resetSent) {
    return (
      <div className="auth-page min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="font-display font-light text-2xl tracking-tight text-foreground">Thera<span className="text-primary">link</span></span>
            </Link>
            <Card className="border-border shadow-medium animate-scale-in">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-success" />
                </div>
                <CardTitle className="font-display font-light text-2xl">{t('reset.success.title')}</CardTitle>
                <CardDescription>{t('reset.success.message')}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center mb-6">{t('reset.subtitle')}</p>
                <Button variant="outline" className="w-full" onClick={() => handleModeChange('login')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('reset.backToLogin')}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // ── First screen: full photo with Google, Apple or email ──
  if ((mode === 'login' || mode === 'signup') && !mfaFactorId && !showEmail) {
    return (
      <div className="auth-page relative min-h-[100dvh] w-full overflow-hidden bg-background">
        <img
          src={authMistyRiver}
          alt=""
          width={900}
          height={1588}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/55 via-background/5 to-forest/95" aria-hidden="true" />

        <div className="absolute top-4 left-4 z-20">
          <Button type="button" variant="ghost" size="sm" className="rounded-full bg-background/70 text-foreground backdrop-blur-sm hover:bg-background" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            {t('back', { ns: 'common', defaultValue: 'Back' })}
          </Button>
        </div>
        <div className="absolute top-4 right-4 z-20 rounded-full bg-background/70 backdrop-blur-sm">
          <LanguageSelector />
        </div>

        <main className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-sm flex-col items-center px-6 pb-8 pt-[12vh] text-center">
          <Link to="/" className="flex flex-col items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <TheralinkLogo size="xl" />
            <h1 className="mt-2 font-display text-[48px] leading-none tracking-[0.02em] text-forest">Theralink</h1>
          </Link>
          <div className="mt-14 w-full space-y-4 rounded-[28px] bg-background/75 p-5 shadow-[0_20px_60px_-30px_hsl(var(--foreground)/0.6)] backdrop-blur-md sm:mt-16">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-muted/80 p-1" role="tablist" aria-label={say('Sign in or create an account')}>
              {(['login', 'signup'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => { if (mode !== m) handleModeChange(m); }}
                  className={`rounded-full py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${mode === m ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  {m === 'login' ? t('login.submit', 'Log in') : t('login.signupLink', 'Sign up')}
                </button>
              ))}
            </div>
            {mode === 'signup' && (
              <div className="rounded-2xl bg-card/90 px-4 py-3.5 text-left">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id="agree-to-terms-welcome"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => {
                      setAgreedToTerms(checked === true);
                      if (checked === true) setErrors((prev) => ({ ...prev, terms: undefined }));
                    }}
                    aria-invalid={!!errors.terms}
                    aria-describedby={errors.terms ? 'agree-to-terms-welcome-error' : undefined}
                    className={`h-5 w-5 shrink-0 border-2 border-forest/60 bg-background ${errors.terms ? 'border-destructive ring-2 ring-destructive/30' : ''}`}
                  />
                  <Label htmlFor="agree-to-terms-welcome" className="cursor-pointer text-[13px] font-normal leading-5 text-foreground">
                    {termsLabel}
                  </Label>
                </div>
                {errors.terms && (
                  <p id="agree-to-terms-welcome-error" role="alert" className="mt-2 text-xs text-destructive">{errors.terms}</p>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              disabled={!!oauthLoading || (mode === 'signup' && !agreedToTerms)}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-card px-5 text-[16px] font-medium text-foreground shadow-[0_8px_24px_-12px_hsl(var(--foreground)/0.45)] transition-transform duration-200 active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <svg aria-hidden="true" width="20" height="20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.170 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.450 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.950 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
              {t('authPage.continueWithGoogle', { defaultValue: 'Continue with Google' })}
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('apple')}
              disabled={!!oauthLoading || (mode === 'signup' && !agreedToTerms)}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-foreground px-5 text-[16px] font-medium text-background transition-transform duration-200 active:scale-[0.99] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <svg aria-hidden="true" width="18" height="20" viewBox="0 0 384 512" fill="currentColor"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
              {t('authPage.continueWithApple', { defaultValue: 'Continue with Apple' })}
            </button>

            <div className="flex items-center gap-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              {t('authPage.or', 'or')}
              <span className="h-px flex-1 bg-border" />
            </div>

            <button
              type="button"
              onClick={() => { if (requireTermsForSignup()) setShowEmail(true); }}
              disabled={mode === 'signup' && !agreedToTerms}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-full border border-border bg-card/90 px-5 text-[16px] font-medium text-foreground transition-transform duration-200 active:scale-[0.99] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <Mail className="h-5 w-5" aria-hidden="true" />
              {mode === 'signup'
                ? t('authPage.signUpWithEmail', 'Sign up with email')
                : t('authPage.signInWithEmail', 'Sign in with email')}
            </button>
            {mode === 'signup' && (() => {
              const guest = readGuestDraft();
              if (guest?.ready) {
                return (
                  <p className="text-center text-[13px] text-foreground/80">
                    {t('authPage.answersSaved', 'Your answers are saved. Create your account to finish.')}
                  </p>
                );
              }
              let intent: string | null = null;
              try { intent = localStorage.getItem('theralink_role_intent'); } catch { /* optional */ }
              if (searchParams.get('redirect') || searchParams.get('role') || intent === 'therapist') return null;
              return (
                <Link
                  to="/onboarding"
                  className="block rounded-lg text-center text-[13px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('authPage.answerQuestionsFirst', 'New here? Answer a few quick questions first')}
                </Link>
              );
            })()}



          </div>

          {/* Someone in crisis may be signed out: help never needs an account. */}
          <p className="mt-6 text-[15px] text-forest-foreground">
            {t('onboarding.step1.dangerLine')}{' '}
            <Link to="/get-help" className="inline-block rounded py-2.5 font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground">
              {t('onboarding.step1.dangerLink')}
            </Link>
          </p>
        </main>
      </div>
    );
  }

  if (confirmEmailSentTo) {
    return (
      <div className="auth-page min-h-screen flex items-center justify-center bg-background px-6">
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-6 w-6 text-primary" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl text-foreground">{say('Check your inbox')}</h1>
          <p className="text-sm text-muted-foreground">
            {withParts(say('We sent a link to <strong>{{email}}</strong>. Open it to finish creating your account.', { email: confirmEmailSentTo }), { strong: (words) => <strong className="text-foreground">{words}</strong> })}
          </p>
          <p className="text-xs text-muted-foreground">{say("Can't see it? Check your spam folder, or go back and check the address.")}</p>
          <Button variant="outline" className="rounded-full" onClick={() => { setConfirmEmailSentTo(null); handleModeChange('login'); }}>
            {say('Back to log in')}
          </Button>
        </div>
      </div>
    );
  }

  // ── Email form: split layout on desktop, stacked on mobile ──
  const wrongPassword = credentialsFailed && mode === 'login' && !mfaFactorId;
  return (
    <div className="auth-page min-h-screen flex flex-col lg:flex-row bg-background">
      {/* Always a way back to the landing page, even when this screen was
          opened in a fresh tab and the browser has no history to go back to. */}
      <div className="absolute top-4 left-4 z-50">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="rounded-full bg-background/80 text-foreground backdrop-blur-sm hover:bg-background"
          onClick={() => {
            if (mfaFactorId) { setMfaFactorId(null); setMfaCode(''); return; }
            if (linkSentTo) { setLinkSentTo(null); setFormError(null); return; }
            if (mode === 'login' || mode === 'signup') { setFormError(null); setCredentialsFailed(false); setShowEmail(false); return; }
            if (mode === 'reset') { handleModeChange('login'); setShowEmail(true); return; }
            navigate('/');
          }}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          {say('Back')}
        </Button>
      </div>

      {/* Language selector */}
      <div className="absolute top-4 right-4 z-50 rounded-full bg-background/80 backdrop-blur-sm">
        <LanguageSelector />
      </div>

      {/* Photo brand panel: full height on desktop, a banner on phones */}
      <div className="relative w-full h-[210px] shrink-0 lg:h-auto lg:min-h-screen lg:w-1/2 overflow-hidden">
        <img
          src={authForestLake}
          alt=""
          width={900}
          height={1575}
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/30 via-forest/35 to-forest/90" aria-hidden="true" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 pb-7 pt-12 text-center text-forest-foreground lg:items-start lg:justify-between lg:p-12 lg:text-left">
          <Link to="/" className="flex flex-col items-center gap-2 lg:mt-12 lg:flex-row lg:gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground">
            <span className="hidden lg:block"><TheralinkLogo size="md" /></span>
            <span className="font-display text-[40px] leading-none tracking-tight lg:text-3xl">Theralink</span>
          </Link>
          <div className="hidden lg:block max-w-md space-y-5">
            <p className="text-base leading-relaxed text-forest-foreground/85">
              {t('authPage.brandSubtitle')}
            </p>
          </div>

          <p className="hidden lg:flex items-center gap-2 text-sm text-forest-foreground/80">
            <TheralinkMark className="h-4 w-4" />
            {t('authPage.trustedByThousands')}
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="relative z-10 -mt-8 flex flex-1 flex-col items-center rounded-t-[28px] bg-background px-6 pb-10 pt-8 lg:mt-0 lg:justify-center lg:rounded-none lg:p-12">
        {linkSentTo && mode === 'login' && !mfaFactorId ? (
          <CheckInbox
            message={withParts(
              t('authPage.signInLinkSent', { email: `<strong>${linkSentTo}</strong>`, interpolation: { escapeValue: false }, defaultValue: 'If {{email}} has a Theralink account, a sign-in link is on its way. Open it on this device.' }),
              { strong: (words) => <strong className="break-words font-semibold text-foreground"><bdi>{words}</bdi></strong> },
            )}
            problem={formError}
            onSendAgain={sendSignInLink}
          />
        ) : (
        <div className="w-full max-w-md">
          <div className="mb-6 text-center lg:text-left">
            <h2 className="font-display text-3xl min-[360px]:text-[34px] md:text-4xl text-foreground tracking-tight leading-tight">
              {mode === 'update-password' ? t('updatePassword.title')
                : mode === 'reset' ? <Trans t={t} i18nKey="reset.title" components={{ em: <em className="text-gold-ink not-italic font-light" /> }} />
                : mode === 'signup' ? <Trans t={t} i18nKey="authPage.createYourAccount" components={{ em: <em className="text-gold-ink not-italic italic font-light" /> }} />
                : <Trans t={t} i18nKey="authPage.welcomeBack" components={{ em: <em className="text-gold-ink not-italic italic font-light" /> }} />}
            </h2>
            {mode !== 'login' && (
              <p className={cn('text-muted-foreground', mode === 'reset' ? 'mt-3 text-[17px] leading-relaxed' : 'mt-1 text-sm')}>
                {mode === 'update-password' ? t('updatePassword.subtitle')
                  : mode === 'reset' ? t('reset.intro')
                  : t('authPage.startJourneyToday')}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode !== 'update-password' && !mfaFactorId && (
              <div className="space-y-2">
                <Label htmlFor="email">{t('login.email')}</Label>
                <div className="relative">
                  <Input
                    ref={emailRef}
                    id="email"
                    type="email"
                    autoComplete={mode === 'signup' ? 'email' : 'username'}
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    placeholder={t('login.emailPlaceholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={cn(authField, errors.email && 'border-destructive')}
                    required
                  />
                </div>
                {errors.email && <p id="email-error" role="alert" className="text-sm text-destructive">{say(errors.email)}</p>}
              </div>
            )}

            {!mfaFactorId && (mode === 'login' || mode === 'signup' || mode === 'update-password') && (
              <div className="space-y-2">
                <Label htmlFor="password">
                  {mode === 'update-password' ? t('updatePassword.password') : t('login.password')}
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    aria-invalid={!!errors.password || wrongPassword}
                    aria-describedby={errors.password ? 'password-error' : wrongPassword ? 'wrong-password' : undefined}
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('login.passwordPlaceholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(authField, 'pe-14', (errors.password || wrongPassword) && 'border-destructive')}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t('login.hidePassword', 'Hide password') : t('login.showPassword', 'Show password')}
                    className="absolute end-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
                  </button>
                </div>
                {errors.password && <p id="password-error" role="alert" className="text-sm text-destructive">{say(errors.password)}</p>}
                {wrongPassword && (
                  <div className="pt-1 text-[15px]">
                    {!errors.password && <p key={failedTries} id="wrong-password" role="alert" className="text-destructive">{t('errors.noMatch')}</p>}
                    <button
                      type="button"
                      onClick={() => handleModeChange('reset')}
                      className="min-h-11 rounded text-start font-medium text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {t('login.forgotPassword')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {mfaFactorId && (
              <div className="space-y-2">
                <Label htmlFor="mfa-code">{t('authPage.mfa.verificationCode')}</Label>
                <Input
                  id="mfa-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(event) => setMfaCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="text-center text-lg tracking-[0.35em]"
                  autoFocus
                  required
                />
                <p className="text-sm text-muted-foreground">{t('authPage.mfa.enterCodeFromApp')}</p>
              </div>
            )}

            {mode === 'update-password' && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('updatePassword.confirmPassword')}</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    autoComplete="new-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('updatePassword.confirmPasswordPlaceholder')}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={cn(authField, errors.confirmPassword && 'border-destructive')}
                    required
                  />
                </div>
                {errors.confirmPassword && <p className="text-sm text-destructive">{say(errors.confirmPassword)}</p>}
              </div>
            )}




            {mode === 'login' && !mfaFactorId && !wrongPassword && (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                  />
                  <Label htmlFor="remember-me" className="cursor-pointer py-3 text-[15px] font-normal">
                    {t('login.rememberMe')}
                  </Label>
                </div>
                <button
                  type="button"
                  onClick={() => handleModeChange('reset')}
                  className="min-h-11 rounded text-end text-[15px] font-medium text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {t('login.forgotPassword')}
                </button>
              </div>
            )}

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="agree-to-terms"
                    checked={agreedToTerms}
                    onCheckedChange={(checked) => {
                      setAgreedToTerms(checked === true);
                      if (checked === true) setErrors((prev) => ({ ...prev, terms: undefined }));
                    }}
                    aria-invalid={!!errors.terms}
                    className={`mt-0.5 ${errors.terms ? 'border-destructive ring-2 ring-destructive/30' : ''}`}
                  />
                  <Label htmlFor="agree-to-terms" className="text-[13px] font-normal leading-5 cursor-pointer text-muted-foreground">
                    {termsLabel}
                  </Label>
                </div>
                {errors.terms && <p className="text-sm text-destructive">{errors.terms}</p>}
              </div>
            )}

            {formError && (
              <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <p>{formError}</p>
              </div>
            )}
            <Button type="submit" className="h-auto min-h-[54px] w-full whitespace-normal rounded-full bg-forest text-base font-semibold text-forest-foreground hover:bg-forest/90" disabled={loading}>
              {loading
                ? t('loading', { ns: 'common', defaultValue: 'Please wait...' })
                : mode === 'update-password' ? t('updatePassword.submit')
                : mode === 'reset' ? t('reset.submit')
                : mfaFactorId ? t('authPage.mfa.verifyAndContinue')
                : mode === 'signup' ? t('signup.submit')
                : t('login.submit')}
            </Button>
            {mode === 'login' && !mfaFactorId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => void sendSignInLink()}
                disabled={sendingLink}
                className="-mt-1 h-auto min-h-[54px] w-full py-2.5 whitespace-normal rounded-full border-border bg-card text-base font-semibold text-foreground"
              >
                {t('authPage.emailSignInLink', { defaultValue: 'Email me a sign-in link' })}
              </Button>
            )}
          </form>

          {mode !== 'update-password' && (
            <div className="mt-4 text-center space-y-3">
              {mode !== 'reset' && !wrongPassword && (
                <>
                  <button
                    type="button"
                    onClick={() => handleModeChange(mode === 'signup' ? 'login' : 'signup')}
                    className="min-h-11 rounded text-[15px] text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {mode === 'signup' ? t('signup.hasAccount') : t('login.noAccount')}{' '}
                    <span className="font-semibold text-forest underline-offset-4 hover:underline">
                      {mode === 'signup' ? t('signup.loginLink') : t('login.signupLink')}
                    </span>
                  </button>
                  {/* Therapist sign-up link */}
                  {mode === 'signup' && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        {t('authPage.areYouTherapist')}{' '}
                        <Link to="/become-therapist" className="text-primary hover:underline font-medium">
                          {t('authPage.applyToJoinAsProfessional')}
                        </Link>
                      </p>
                    </div>
                  )}
                </>
              )}
              {/* Someone in crisis may be locked out: help never needs an account. */}
              <p className={cn('text-[15px] text-muted-foreground', wrongPassword || mode === 'reset' ? 'mt-8' : '-mt-2')}>
                {t('onboarding.step1.dangerLine')}{' '}
                <Link to="/get-help" className="inline-block rounded py-2.5 font-semibold text-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {t('onboarding.step1.dangerLink')}
                </Link>
              </p>
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}
