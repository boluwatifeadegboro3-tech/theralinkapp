import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Lock, ArrowRight, Eye, EyeOff, ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useSay } from '@/i18n/plain';

const FORM_ERRORS = {
  email: 'Please enter a valid email address',
  short: 'Password must be at least 6 characters',
  mismatch: "Passwords don't match",
};

const passwordSchema = z
  .object({
    password: z.string().min(6, FORM_ERRORS.short),
    confirmPassword: z.string().min(6, FORM_ERRORS.short),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: FORM_ERRORS.mismatch,
    path: ['confirmPassword'],
  });

type Status = 'verifying' | 'ready' | 'invalid' | 'updated';

/**
 * Dedicated password-recovery route.
 *
 * IMPORTANT: this route must NOT be wrapped in AuthenticatedRedirect. Clicking
 * a Supabase recovery link creates a valid session, and any auth-aware guard
 * would immediately punt the user into the dashboard before they can pick a
 * new password. `AuthenticatedRedirect` additionally recognises recovery
 * signals and forwards here as a safety net.
 */
export default function ResetPassword() {
  const say = useSay();
  usePageMeta(PAGE_META.auth);
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { toast } = useToast();

  const [status, setStatus] = useState<Status>('verifying');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Safety net — if the client emits PASSWORD_RECOVERY before we finish
    // exchanging manually, mark the form ready.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (cancelled) return;
      if (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') setStatus('ready');
    });

    (async () => {
      try {
        // Modern (PKCE) reset links land as `?code=...`
        const url = new URL(window.location.href);
        const code = url.searchParams.get('code');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (cancelled) return;
          if (error) {
            console.error('exchangeCodeForSession failed', error);
            setStatus('invalid');
            return;
          }
          // Clean the code out of the URL so refreshes don't re-run the exchange.
          url.searchParams.delete('code');
          window.history.replaceState({}, '', url.pathname + url.search + url.hash);
        }

        // Legacy hash links (`#access_token=…&type=recovery`) are handled
        // automatically by the Supabase client via detectSessionInUrl.
        // Either way, we just need to confirm a session exists.
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        setStatus(data.session ? 'ready' : 'invalid');
      } catch (e) {
        console.error('Recovery session check failed', e);
        if (!cancelled) setStatus('invalid');
      }
    })();

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  const validate = () => {
    try {
      passwordSchema.parse({ password, confirmPassword });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: { password?: string; confirmPassword?: string } = {};
        error.issues.forEach((err) => {
          if (err.path[0] === 'password') fieldErrors.password = t('errors.passwordTooShort');
          if (err.path[0] === 'confirmPassword') fieldErrors.confirmPassword = t('errors.passwordsMismatch');
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        console.error('updateUser failed', error);
        toast({
          title: t('errors.generic'),
          description: t('errors.generic'),
          variant: 'destructive',
        });
        return;
      }
      // Invalidate the recovery session so the same email link cannot be
      // reused to change the password again.
      await supabase.auth.signOut();
      setStatus('updated');
      toast({
        title: t('updatePassword.success.title'),
        description: t('updatePassword.success.message'),
      });
      // Send the user back to sign in with the new password.
      setTimeout(() => navigate('/auth?mode=login', { replace: true }), 1500);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Verifying ────────────────────────────────────────────────────────────
  if (status === 'verifying') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="flex items-center gap-3 text-muted-foreground">
          <BrandLoader className="h-4 w-4 animate-spin" />
          <span className="text-sm">{t('resetLink.verifying')}</span>
        </div>
      </div>
    );
  }

  // ── Invalid / expired ────────────────────────────────────────────────────
  if (status === 'invalid') {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="font-display font-light text-2xl tracking-tight text-foreground">
                Thera<span className="text-primary">link</span>
              </span>
            </Link>
            <Card className="border-border shadow-medium animate-scale-in">
              <CardHeader className="text-center">
                <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="h-8 w-8 text-warning" />
                </div>
                <CardTitle className="font-display font-light text-2xl">{t('resetLink.invalidTitle')}</CardTitle>
                <CardDescription>
                  {t('resetLink.invalidDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="hero" className="w-full" onClick={() => navigate('/auth?mode=reset', { replace: true })}>
                  {t('resetLink.requestNewLink')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" className="w-full" onClick={() => navigate('/auth', { replace: true })}>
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

  // ── Success ──────────────────────────────────────────────────────────────
  if (status === 'updated') {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <Link to="/" className="flex items-center justify-center gap-2 mb-8">
              <TheralinkLogo size="lg" />
              <span className="font-display font-light text-2xl tracking-tight text-foreground">
                Thera<span className="text-primary">link</span>
              </span>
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
                <Button variant="hero" className="w-full" onClick={() => navigate('/auth?mode=login', { replace: true })}>
                  {t('resetLink.continueToSignIn')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // ── Ready — show the new-password form ───────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center justify-center gap-2 mb-8">
            <TheralinkLogo size="lg" />
            <span className="font-display font-light text-2xl tracking-tight text-foreground">
              Thera<span className="text-primary">link</span>
            </span>
          </Link>
          <Card className="border-border shadow-medium animate-scale-in">
            <CardHeader>
              <CardTitle className="font-display font-light text-2xl">{t('updatePassword.title')}</CardTitle>
              <CardDescription>{t('updatePassword.subtitle')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password">{t('updatePassword.password')}</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder={t('updatePassword.passwordPlaceholder')}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`pl-10 pr-10 ${errors.password ? 'border-destructive' : ''}`}
                      required
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPassword ? t('updatePassword.hidePassword') : t('updatePassword.showPassword')}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-sm text-destructive">{say(errors.password)}</p>}
                </div>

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
                      autoComplete="new-password"
                    />
                  </div>
                  {errors.confirmPassword && <p className="text-sm text-destructive">{say(errors.confirmPassword)}</p>}
                </div>

                <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <BrandLoader className="h-4 w-4 animate-spin" />
                      {t('updatePassword.updating')}
                    </>
                  ) : (
                    <>
                      {t('updatePassword.submit')}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
