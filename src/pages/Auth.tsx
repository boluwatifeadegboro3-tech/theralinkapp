import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Lock, ArrowRight, Eye, EyeOff, ArrowLeft, CheckCircle, Gift } from 'lucide-react';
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

// Store questionnaire responses in localStorage until signup completes
const QUESTIONNAIRE_KEY = 'theralink_presignup_responses';
const REFERRAL_CODE_KEY = 'theralink_referral_code';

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
  
  
  // Referral state
  const [referralCode, setReferralCode] = useState('');
  
  const { signIn, signUp, user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { track } = useAnalytics();

  // Listen for password recovery event
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update-password');
      }
    });

    // Check if we're coming from a recovery link (check URL hash for recovery type)
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const type = hashParams.get('type');
    if (type === 'recovery') {
      setMode('update-password');
    }

    return () => subscription.unsubscribe();
  }, []);

  // Check for stored referral code from localStorage
  useEffect(() => {
    // Silently clean up malformed questionnaire data if present
    const stored = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (stored) {
      try {
        JSON.parse(stored);
      } catch {
        localStorage.removeItem(QUESTIONNAIRE_KEY);
      }
    }

    const storedRef = localStorage.getItem(REFERRAL_CODE_KEY);
    if (storedRef) {
      setReferralCode(storedRef);
    }
  }, []);

  // Redirect based on onboarding status - skip onboarding for returning users
  // Also process referral for new users
  useEffect(() => {
    if (!authLoading && user && mode !== 'update-password') {
      // Wait for profile to load before deciding where to redirect
      if (profile !== null) {
        // Check if this is a new user who might have a referral code
        const storedRef = localStorage.getItem(REFERRAL_CODE_KEY);
        if (storedRef && !profile.onboarding_completed) {
          // Process referral for new signups
          processReferralCode(user.id);
        }

        // Honor redirect param for safe internal paths (therapist flow etc.)
        const redirectParam = searchParams.get('redirect');
        const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//') ? redirectParam : null;
        
        if (profile.onboarding_completed) {
          navigate(safeRedirect || '/dashboard');
        } else {
          // Store redirect so onboarding can forward after completion
          if (safeRedirect) {
            sessionStorage.setItem('theralink_post_onboarding_redirect', safeRedirect);
          }
          navigate('/onboarding');
        }
      }
    }
  }, [user, profile, authLoading, navigate, mode, searchParams]);

  const validateForm = () => {
    try {
      if (mode === 'reset') {
        emailSchema.parse({ email });
      } else if (mode === 'update-password') {
        passwordSchema.parse({ password, confirmPassword });
      } else {
        authSchema.parse({ email, password });
      }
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

  // Sync questionnaire responses to profile after signup
  const syncQuestionnaireToProfile = async (userId: string) => {
    const stored = localStorage.getItem(QUESTIONNAIRE_KEY);
    if (!stored) return;

    try {
      const responses: QuestionnaireResponses = JSON.parse(stored);
      
      await supabase
        .from('profiles')
        .update({
          intent_reasons: responses.intentReasons,
          coping_patterns: responses.copingPatterns,
          intensity_level: responses.intensityLevel,
          support_goals: responses.supportGoals,
          support_preference: responses.supportPreference,
          energy_level: responses.energyLevel,
          additional_context: responses.additionalContext,
        })
        .eq('id', userId);

      // Clear localStorage after successful sync
      localStorage.removeItem(QUESTIONNAIRE_KEY);
    } catch (error) {
      console.error('Failed to sync questionnaire responses:', error);
    }
  };

  // Process referral after signup
  const processReferralCode = async (userId: string) => {
    const code = referralCode || localStorage.getItem(REFERRAL_CODE_KEY);
    if (!code) return;

    try {
      const { error } = await supabase.functions.invoke('track-referral', {
        body: { referralCode: code, referredUserId: userId }
      });

      if (!error) {
        toast({
          title: '🎉 Welcome bonus applied!',
          description: 'You\'ve received 2 days of premium access.',
        });
      }
      
      // Clear the referral code regardless of success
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
          toast({
            title: t('errors.generic'),
            description: error.message,
            variant: 'destructive',
          });
        } else {
          setPasswordUpdated(true);
          toast({
            title: t('updatePassword.success.title'),
            description: t('updatePassword.success.message'),
          });
        }
      } else if (mode === 'reset') {
        const redirectUrl = `${window.location.origin}/auth`;
        
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: redirectUrl,
        });

        if (error) {
          toast({
            title: t('errors.generic'),
            description: error.message,
            variant: 'destructive',
          });
        } else {
          setResetSent(true);
          toast({
            title: t('reset.success.title'),
            description: t('reset.success.message'),
          });
        }
      } else if (mode === 'signup') {
        track({ eventName: 'signup_started' });
        const { error, data } = await signUp(email, password);
        if (error) {
          if (error.message.includes('already registered')) {
            toast({
              title: t('errors.emailInUse'),
              description: t('errors.emailInUse'),
              variant: 'destructive',
            });
          } else {
            toast({
              title: t('errors.generic'),
              description: error.message,
              variant: 'destructive',
            });
          }
        } else {
          track({ eventName: 'signup_completed' });
          if (data?.user?.id) {
            await syncQuestionnaireToProfile(data.user.id);
          }
          toast({
            title: t('signup.title'),
            description: t('signup.subtitle'),
          });
          // Store redirect so onboarding can forward after completion
          const redirectParam = searchParams.get('redirect');
          if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
            sessionStorage.setItem('theralink_post_onboarding_redirect', redirectParam);
          }
          navigate('/onboarding');
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          toast({
            title: t('errors.invalidCredentials'),
            description: t('errors.invalidCredentials'),
            variant: 'destructive',
          });
        } else {
          // Store remember me preference
          if (!rememberMe) {
            sessionStorage.setItem('theralink_session_only', 'true');
          } else {
            sessionStorage.removeItem('theralink_session_only');
          }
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

  const handleGetHelp = () => {
    navigate('/get-help');
  };

  // Early return for loading or authenticated users - prevents flash of auth form
  if (authLoading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t('loading', { ns: 'common' })}</div>
      </div>
    );
  }

  // Password updated confirmation
  if (passwordUpdated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="text-2xl font-bold text-foreground">THERALINK</span>
            </Link>

            <Card className="border-border shadow-medium animate-scale-in">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-8 w-8 text-success" />
                </div>
                <CardTitle className="text-2xl">{t('updatePassword.success.title')}</CardTitle>
                <CardDescription>
                  {t('updatePassword.success.message')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="hero" 
                  className="w-full" 
                  onClick={() => navigate('/dashboard')}
                >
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

  // Reset sent confirmation
  if (resetSent) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="text-2xl font-bold text-foreground">THERALINK</span>
            </Link>

            <Card className="border-border shadow-medium animate-scale-in">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-8 w-8 text-success" />
                </div>
                <CardTitle className="text-2xl">{t('reset.success.title')}</CardTitle>
                <CardDescription>
                  {t('reset.success.message')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground text-center mb-6">
                  {t('reset.subtitle')}
                </p>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => handleModeChange('login')}
                >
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


  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Language selector header */}
      <div className="absolute top-4 right-4 z-50">
        <LanguageSelector />
      </div>
      
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center justify-center gap-2 mb-8">
            <TheralinkLogo size="lg" />
            <span className="text-2xl font-bold text-foreground">THERALINK</span>
          </Link>

          <Card className="border-border shadow-medium animate-scale-in">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                {mode === 'update-password'
                  ? t('updatePassword.title')
                  : mode === 'reset' 
                    ? t('reset.title')
                    : mode === 'signup' 
                      ? t('signup.title')
                      : t('login.title')
                }
              </CardTitle>
              <CardDescription>
                {mode === 'update-password'
                  ? t('updatePassword.subtitle')
                  : mode === 'reset'
                    ? t('reset.subtitle')
                    : mode === 'signup' 
                      ? t('signup.subtitle')
                      : t('login.subtitle')
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                    {errors.email && (
                      <p className="text-sm text-destructive">{errors.email}</p>
                    )}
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
                    {errors.password && (
                      <p className="text-sm text-destructive">{errors.password}</p>
                    )}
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
                    {errors.confirmPassword && (
                      <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                    )}
                  </div>
                )}

                {mode === 'signup' && (
                  <div className="rounded-lg border-2 border-dashed border-primary/30 bg-primary/5 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-primary">
                      <Gift className="h-5 w-5" />
                      <span className="font-semibold text-sm">Have a referral code?</span>
                      <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full">+2 days free</span>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        placeholder="Enter code (e.g., HEAL7X2K)"
                        value={referralCode}
                        onChange={(e) => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8))}
                        className="font-mono uppercase tracking-wider flex-1"
                        maxLength={8}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter a friend's code to get 2 days of premium free!
                    </p>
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

                <Button 
                  type="submit" 
                  variant="hero" 
                  className="w-full" 
                  disabled={loading}
                >
                  {loading 
                    ? t('loading', { ns: 'common', defaultValue: 'Please wait...' })
                    : mode === 'update-password'
                      ? t('updatePassword.submit')
                      : mode === 'reset'
                        ? t('reset.submit')
                        : mode === 'signup' 
                          ? t('signup.submit')
                          : t('login.submit')
                  }
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              {/* Google OAuth — shown on login + signup, not on reset/update-password */}
              {(mode === 'login' || mode === 'signup') && (
                <div className="mt-4 space-y-3">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-card px-2 text-muted-foreground">or continue with</span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full gap-3"
                    onClick={async () => {
                      const { error } = await lovable.auth.signInWithOAuth('google', {
                        redirect_uri: window.location.origin,
                      });
                      if (error) {
                        toast({ title: 'Google sign-in failed', description: String(error), variant: 'destructive' });
                      }
                    }}
                  >
                    {/* Google logo SVG */}
                    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                    Continue with Google
                  </Button>
                </div>
              )}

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
                        className="text-sm text-muted-foreground hover:text-primary transition-colors block w-full"
                      >
                        {mode === 'signup' 
                          ? t('signup.hasAccount') + ' ' + t('signup.loginLink')
                          : t('login.noAccount') + ' ' + t('login.signupLink')
                        }
                      </button>
                      {mode === 'signup' && (
                        <div className="pt-2 border-t border-border">
                          <button
                            type="button"
                            onClick={() => navigate('/become-therapist')}
                            className="text-sm text-primary hover:text-primary/80 transition-colors font-medium"
                          >
                            🩺 Are you a therapist? Apply to join →
                          </button>
                        </div>
                      )}
                      {mode === 'signup' && (
                        <p className="text-xs text-muted-foreground text-center pt-1">
                          By signing up you agree to our{' '}
                          <Link to="/terms" className="text-primary hover:underline">Terms of Service</Link>
                          {' '}and{' '}
                          <Link to="/privacy-policy" className="text-primary hover:underline">Privacy Policy</Link>
                          .
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
