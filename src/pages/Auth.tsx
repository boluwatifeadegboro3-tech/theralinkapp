import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, ArrowRight, Eye, EyeOff, ArrowLeft, CheckCircle, Gift, Heart, ShieldCheck, Users, Sparkles } from 'lucide-react';
import { lovable } from '@/integrations/lovable/index';
import { Checkbox } from '@/components/ui/checkbox';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useAnalytics } from '@/hooks/useAnalytics';
import { LanguageSelector } from '@/components/LanguageSelector';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

interface QuestionnaireResponses {
  intentReasons: string[];
  copingPatterns: string[];
  intensityLevel: string;
  supportGoals: string[];
  supportPreference: string;
  energyLevel: string;
  additionalContext: string;
}

const authSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const passwordSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type AuthMode = 'login' | 'signup' | 'reset' | 'update-password';

const QUESTIONNAIRE_KEY = 'theralink_presignup_responses';
const REFERRAL_CODE_KEY = 'theralink_referral_code';

const BRAND_FEATURES = [
  { icon: Heart, title: 'Private & safe', desc: 'Your journal and reflections are only ever yours.' },
  { icon: ShieldCheck, title: 'Evidence-based tools', desc: 'Grounded in CBT and DBT techniques that actually work.' },
  { icon: Users, title: 'Community support', desc: 'Peer circles and therapist access when you\'re ready.' },
];

export default function Auth() {
  usePageMeta(PAGE_META.auth);
  const { t } = useTranslation('auth');
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; confirmPassword?: string }>({});
  const [rememberMe, setRememberMe] = useState(true);
  const [referralCode, setReferralCode] = useState('');
  const [signupSent, setSignupSent] = useState<{ email: string } | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  const { signIn, signUp, user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { track } = useAnalytics();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('update-password');
    });
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    if (hashParams.get('type') === 'recovery') setMode('update-password');
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (stored) {
      try { JSON.parse(stored); } catch { localStorage.removeItem(QUESTIONNAIRE_KEY); }
    }
    const storedRef = localStorage.getItem(REFERRAL_CODE_KEY);
    if (storedRef) setReferralCode(storedRef);
  }, []);

  // Resend cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setInterval(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [resendCooldown]);

  const parseRateLimitMessage = (msg: string): { rateLimited: boolean; waitSeconds: number } => {
    if (!msg) return { rateLimited: false, waitSeconds: 0 };
    const lower = msg.toLowerCase();
    if (lower.includes('over_email_send_rate_limit') || lower.includes('email rate limit')) {
      return { rateLimited: true, waitSeconds: 60 };
    }
    const m = msg.match(/after\s+(\d+)\s*seconds?/i);
    if (m) return { rateLimited: true, waitSeconds: Math.min(120, parseInt(m[1], 10) || 30) };
    return { rateLimited: false, waitSeconds: 0 };
  };

  const handleResendConfirmation = async () => {
    if (!signupSent || resendCooldown > 0 || resending) return;
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: signupSent.email });
      if (error) {
        const { rateLimited, waitSeconds } = parseRateLimitMessage(error.message);
        if (rateLimited) {
          setResendCooldown(waitSeconds);
          toast({
            title: t('errors.rateLimited.title', { defaultValue: 'Too many requests' }),
            description: t('errors.rateLimited.description', {
              defaultValue:
                'Please wait a moment, then try again. The original email may already be in your inbox or spam folder. If it never arrives, contact info@theralinkapp.me.',
            }),
            variant: 'destructive',
          });
        } else {
          toast({ title: t('errors.generic'), description: error.message, variant: 'destructive' });
        }
      } else {
        setResendCooldown(60);
        toast({
          title: t('signup.checkInbox.resentTitle', { defaultValue: 'Email resent' }),
          description: t('signup.checkInbox.resentDescription', {
            defaultValue: 'We sent another confirmation link. Check your inbox and spam folder.',
          }),
        });
      }
    } finally {
      setResending(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user && mode !== 'update-password') {
      if (profile !== null) {
        const storedRef = localStorage.getItem(REFERRAL_CODE_KEY);
        if (storedRef && !profile.onboarding_completed) processReferralCode(user.id);

        const redirectParam = searchParams.get('redirect');
        const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : null;

        // Check therapist application status — applicants bypass client onboarding
        (async () => {
          const { data: app } = await supabase
            .from('therapist_applications')
            .select('status')
            .eq('user_id', user.id)
            .order('submitted_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (app) {
            if (app.status === 'approved') {
              navigate(safeRedirect || '/therapist');
              return;
            }
            // pending or rejected → status screen, skip client onboarding
            navigate('/therapist-pending');
            return;
          }

          // No therapist application — branch on role intent
          if (profile.onboarding_completed) {
            navigate(safeRedirect || '/dashboard');
          } else {
            if (safeRedirect) sessionStorage.setItem('theralink_post_onboarding_redirect', safeRedirect);
            const intent = (profile as any).intent_role || localStorage.getItem('theralink_role_intent');
            if (!intent) navigate('/role-select');
            else if (intent === 'therapist') navigate('/therapist-intake');
            else navigate('/onboarding');
          }
        })();
      }
    }
  }, [user, profile, authLoading, navigate, mode, searchParams]);

  const validateForm = () => {
    try {
      if (mode === 'reset') emailSchema.parse({ email });
      else if (mode === 'update-password') passwordSchema.parse({ password, confirmPassword });
      else authSchema.parse({ email, password });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { email?: string; password?: string; confirmPassword?: string } = {};
        error.errors.forEach((err) => {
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
      await supabase.from('profiles').update({
        intent_reasons: responses.intentReasons,
        coping_patterns: responses.copingPatterns,
        intensity_level: responses.intensityLevel,
        support_goals: responses.supportGoals,
        support_preference: responses.supportPreference,
        energy_level: responses.energyLevel,
        additional_context: responses.additionalContext,
      }).eq('id', userId);
      localStorage.removeItem(QUESTIONNAIRE_KEY);
    } catch (error) {
      console.error('Failed to sync questionnaire responses:', error);
    }
  };

  const processReferralCode = async (userId: string) => {
    const code = referralCode || localStorage.getItem(REFERRAL_CODE_KEY);
    if (!code) return;
    try {
      const { error } = await supabase.functions.invoke('track-referral', {
        body: { referralCode: code, referredUserId: userId }
      });
      if (!error) toast({ title: '🎉 Welcome bonus applied!', description: 'You\'ve received 2 days of premium access.' });
      localStorage.removeItem(REFERRAL_CODE_KEY);
    } catch (error) {
      console.error('Failed to process referral:', error);
      localStorage.removeItem(REFERRAL_CODE_KEY);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth`,
        });
        if (error) {
          toast({ title: t('errors.generic'), description: error.message, variant: 'destructive' });
        } else {
          setResetSent(true);
          toast({ title: t('reset.success.title'), description: t('reset.success.message') });
        }
      } else if (mode === 'signup') {
        track({ eventName: 'signup_started' });
        const { error, data } = await signUp(email, password);
        if (error) {
          const { rateLimited, waitSeconds } = parseRateLimitMessage(error.message);
          if (rateLimited) {
            // Account likely already created on a prior attempt — show inbox state instead of error
            setSignupSent({ email });
            setResendCooldown(waitSeconds || 60);
            toast({
              title: t('errors.rateLimited.title', { defaultValue: 'Too many requests' }),
              description: t('errors.rateLimited.description', {
                defaultValue:
                  'Please wait a moment, then try again. The original email may already be in your inbox or spam folder. If it never arrives, contact info@theralinkapp.me.',
              }),
              variant: 'destructive',
            });
          } else {
            toast({
              title: error.message.includes('already registered') ? t('errors.emailInUse') : t('errors.generic'),
              description: error.message,
              variant: 'destructive',
            });
          }
        } else {
          track({ eventName: 'signup_completed' });
          if (data?.user?.id) await syncQuestionnaireToProfile(data.user.id);
          const redirectParam = searchParams.get('redirect');
          if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
            sessionStorage.setItem('theralink_post_onboarding_redirect', redirectParam);
          }
          // Show "Check your inbox" state and start a 60s cooldown to prevent retry spam.
          setSignupSent({ email });
          setResendCooldown(60);
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          toast({ title: t('errors.invalidCredentials'), description: t('errors.invalidCredentials'), variant: 'destructive' });
        } else {
          if (!rememberMe) sessionStorage.setItem('theralink_session_only', 'true');
          else sessionStorage.removeItem('theralink_session_only');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    setErrors({});
    setResetSent(false);
    setPasswordUpdated(false);
  };

  if (authLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t('loading', { ns: 'common' })}</div>
      </div>
    );
  }

  if (passwordUpdated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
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
      <div className="min-h-screen flex flex-col bg-background">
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

  if (signupSent) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="absolute top-4 right-4 z-50">
          <LanguageSelector />
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="font-display font-light text-2xl tracking-tight text-foreground">Thera<span className="text-primary">link</span></span>
            </Link>
            <Card className="border-border shadow-medium animate-scale-in">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="font-display font-light text-2xl">
                  {t('signup.checkInbox.title', { defaultValue: 'Check your inbox' })}
                </CardTitle>
                <CardDescription className="mt-2">
                  {t('signup.checkInbox.description', {
                    defaultValue: "We sent a confirmation link to {{email}}. Click it to activate your account. It can take a minute to arrive — also check your spam or promotions folder.",
                    email: signupSent.email,
                  })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleResendConfirmation}
                  disabled={resendCooldown > 0 || resending}
                >
                  {resending
                    ? t('signup.checkInbox.resending', { defaultValue: 'Resending…' })
                    : resendCooldown > 0
                    ? t('signup.checkInbox.cooldown', { defaultValue: 'Resend available in {{seconds}}s', seconds: resendCooldown })
                    : t('signup.checkInbox.resend', { defaultValue: 'Resend confirmation email' })}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setSignupSent(null);
                    setResendCooldown(0);
                    setMode('login');
                  }}
                >
                  {t('signup.checkInbox.continueLogin', { defaultValue: 'I confirmed — continue to sign in' })}
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setSignupSent(null);
                    setResendCooldown(0);
                    setEmail('');
                    setPassword('');
                  }}
                  className="w-full text-xs text-muted-foreground hover:text-primary transition-colors pt-1"
                >
                  {t('signup.checkInbox.different', { defaultValue: 'Use a different email address' })}
                </button>
                <p className="text-xs text-muted-foreground text-center pt-2 border-t border-border">
                  {t('signup.checkInbox.support', { defaultValue: 'Still no email? Contact info@theralinkapp.me' })}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // ── Main auth page: split layout on desktop, stacked on mobile ──
  return (
    <div className="min-h-screen flex bg-background">
      {/* Language selector */}
      <div className="absolute top-4 right-4 z-50">
        <LanguageSelector />
      </div>

      {/* Left brand panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 bg-surface-warm border-r border-card-border flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(184,151,90,0.10),_transparent_60%)] pointer-events-none" aria-hidden="true" />
        <Link to="/" className="flex items-center gap-3 relative">
          <TheralinkLogo size="md" />
          <span className="font-display font-light text-2xl tracking-tight text-foreground">Thera<span className="text-primary">link</span></span>
        </Link>

        <div className="space-y-8 relative">
          <div className="space-y-3">
            <div className="eyebrow">
              <Sparkles className="h-3.5 w-3.5 inline-block mr-1.5 -mt-0.5" />
              Emotional wellbeing, reimagined
            </div>
            <h1 className="font-display font-light text-4xl md:text-5xl text-foreground leading-[1.05] tracking-tight">
              Your private space to <em className="text-gold not-italic italic font-light">regulate</em>, reflect & grow.
            </h1>
            <p className="font-sans font-light text-muted-foreground text-lg leading-relaxed">
              Evidence-based tools for emotional regulation — available between sessions, on tough days, and whenever you need them.
            </p>
          </div>

          <div className="space-y-4">
            {BRAND_FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-4 rounded-2xl bg-card border border-border">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">{title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Trusted by thousands on their mental wellness journey.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12">
        {/* Mobile-only logo */}
        <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
          <TheralinkLogo size="lg" />
          <span className="font-display font-light text-2xl tracking-tight text-foreground">Thera<span className="text-primary">link</span></span>
        </Link>

        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="font-display font-light text-3xl md:text-4xl text-foreground tracking-tight leading-tight">
              {mode === 'update-password' ? t('updatePassword.title')
                : mode === 'reset' ? t('reset.title')
                : mode === 'signup' ? <>Create your <em className="text-gold not-italic italic font-light">account</em></>
                : <>Welcome <em className="text-gold not-italic italic font-light">back</em></>}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              {mode === 'update-password' ? t('updatePassword.subtitle')
                : mode === 'reset' ? t('reset.subtitle')
                : mode === 'signup' ? 'Start your emotional wellness journey today.'
                : 'Sign in to continue your journey.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode !== 'update-password' && (
              <div className="space-y-2">
                <Label htmlFor="email">{t('login.email')}</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('login.emailPlaceholder')}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`pl-10 ${errors.email ? 'border-destructive' : ''}`}
                    required
                  />
                </div>
                {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
              </div>
            )}

            {(mode === 'login' || mode === 'signup' || mode === 'update-password') && (
              <div className="space-y-2">
                <Label htmlFor="password">
                  {mode === 'update-password' ? t('updatePassword.password') : t('login.password')}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('login.passwordPlaceholder')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`pl-10 pr-10 ${errors.password ? 'border-destructive' : ''}`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
              </div>
            )}

            {mode === 'update-password' && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">{t('updatePassword.confirmPassword')}</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    placeholder={t('updatePassword.confirmPasswordPlaceholder')}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`pl-10 ${errors.confirmPassword ? 'border-destructive' : ''}`}
                    required
                  />
                </div>
                {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword}</p>}
              </div>
            )}

            {mode === 'signup' && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-primary">
                  <Gift className="h-4 w-4" />
                  <span className="font-medium text-sm">Have a referral code?</span>
                  <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">+2 days free</span>
                </div>
                <Input
                  type="text"
                  placeholder="Enter code (e.g., HEAL7X2K)"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                  className="font-mono uppercase tracking-wider"
                  maxLength={8}
                />
              </div>
            )}

            {mode === 'login' && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember-me"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked === true)}
                  />
                  <Label htmlFor="remember-me" className="text-sm font-normal cursor-pointer">
                    {t('login.rememberMe')}
                  </Label>
                </div>
                <button
                  type="button"
                  onClick={() => handleModeChange('reset')}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {t('login.forgotPassword')}
                </button>
              </div>
            )}

            <Button type="submit" variant="hero" className="w-full" disabled={loading || (mode === 'signup' && resendCooldown > 0)}>
              {mode === 'signup' && resendCooldown > 0 && !loading
                ? t('signup.cooldown', { defaultValue: 'Please wait {{seconds}}s', seconds: resendCooldown })
                : loading
                ? t('loading', { ns: 'common', defaultValue: 'Please wait...' })
                : mode === 'update-password' ? t('updatePassword.submit')
                : mode === 'reset' ? t('reset.submit')
                : mode === 'signup' ? t('signup.submit')
                : t('login.submit')}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          {mode !== 'update-password' && (
            <div className="mt-6 text-center space-y-3">
              {mode === 'reset' ? (
                <button
                  type="button"
                  onClick={() => handleModeChange('login')}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 inline mr-1" />
                  {t('reset.backToLogin')}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleModeChange(mode === 'signup' ? 'login' : 'signup')}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {mode === 'signup'
                      ? t('signup.hasAccount') + ' ' + t('signup.loginLink')
                      : t('login.noAccount') + ' ' + t('login.signupLink')}
                  </button>
                  {mode === 'signup' && (
                    <p className="text-xs text-muted-foreground">
                      By signing up you agree to our{' '}
                      <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>,{' '}
                      <Link to="/privacy-policy" className="text-primary hover:underline">Privacy Policy</Link>,{' '}
                      <Link to="/acceptable-use" className="text-primary hover:underline">Acceptable Use Policy</Link>
                      {' '}and{' '}
                      <Link to="/therapist-agreement" className="text-primary hover:underline">Therapist Agreement</Link> (if applicable).
                    </p>
                  )}
                  {/* Therapist sign-up link */}
                  {mode === 'signup' && (
                    <div className="pt-2 border-t border-border">
                      <p className="text-xs text-muted-foreground">
                        Are you a therapist?{' '}
                        <Link to="/become-therapist" className="text-primary hover:underline font-medium">
                          Apply to join as a professional →
                        </Link>
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
