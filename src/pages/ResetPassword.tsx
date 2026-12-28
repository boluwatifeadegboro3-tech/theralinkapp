import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { ArrowRight, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { AuthPhotoFrame } from '@/components/auth/AuthPhotoFrame';
import { classifySignInFailure } from '@/lib/signInFailure';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';

const MIN_LENGTH = 6;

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
  const [showPassword, setShowPassword] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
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

  // The link signs the person in just to change the password, so leaving
  // without saving signs them out again.
  const leave = async () => {
    await supabase.auth.signOut({ scope: 'local' });
    navigate('/auth', { replace: true });
  };

  const showProblem = (words: string) => {
    setProblem(words);
    passwordRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < MIN_LENGTH) {
      showProblem(t('errors.passwordTooShort'));
      return;
    }
    setProblem(null);
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        showProblem(error.code === 'same_password' ? t('updatePassword.samePassword')
          : error.code === 'weak_password' ? t('updatePassword.weakPassword')
          : classifySignInFailure(error) === 'network' ? say('Please check your connection and try again.')
          : t('errors.generic'));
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
      <AuthPhotoFrame onBack={() => navigate('/auth', { replace: true })}>
        <div className="w-full max-w-md pt-2 text-center lg:pt-0 [@media(min-height:740px)]:max-lg:pt-20">
          <h1 className="font-display text-3xl leading-tight tracking-tight text-foreground min-[360px]:text-[34px] md:text-4xl">
            <Trans t={t} i18nKey="resetLink.invalidTitle" components={{ em: <em className="font-light not-italic text-gold-ink" /> }} />
          </h1>
          <p className="mx-auto mt-4 max-w-[19rem] text-balance text-[17px] leading-relaxed text-muted-foreground">{t('resetLink.invalidDescription')}</p>
          <Button
            className="mt-8 h-auto min-h-[54px] w-full whitespace-normal rounded-full bg-forest py-2.5 text-base font-semibold text-forest-foreground hover:bg-forest/90"
            onClick={() => navigate('/auth?mode=reset', { replace: true })}
          >
            {t('resetLink.requestNewLink')}
          </Button>
          <HelpLine />
        </div>
      </AuthPhotoFrame>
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

  // ── Ready: choose the new password ───────────────────────────────────────
  return (
    <AuthPhotoFrame onBack={() => void leave()}>
      <div className="w-full max-w-md pt-2 lg:pt-0 [@media(min-height:740px)]:max-lg:pt-6">
        <h1 className="mx-auto mb-7 max-w-[17rem] text-balance text-center font-display text-3xl leading-tight tracking-tight text-foreground min-[360px]:text-[34px] md:text-4xl lg:mx-0 lg:max-w-none lg:text-start">
          <Trans t={t} i18nKey="updatePassword.title" components={{ em: <em className="font-light not-italic text-gold-ink" /> }} />
        </h1>
        <form onSubmit={handleSubmit} noValidate>
          <Label htmlFor="password">{t('updatePassword.password')}</Label>
          <div className="relative mt-2">
            <Input
              ref={passwordRef}
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn('h-[52px] rounded-full px-5 pe-14 md:text-base', problem && 'border-destructive')}
              required
              autoComplete="new-password"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={!!problem}
              aria-describedby="password-note"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute end-1.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={showPassword ? t('updatePassword.hidePassword') : t('updatePassword.showPassword')}
            >
              {showPassword ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
          <p id="password-note" role={problem ? 'alert' : undefined} className={cn('mt-2 ps-1 text-sm', problem ? 'text-destructive' : 'text-muted-foreground')}>
            {problem ?? t('updatePassword.hint')}
          </p>
          <Button
            type="submit"
            disabled={submitting}
            className="mt-6 h-auto min-h-[54px] w-full whitespace-normal rounded-full bg-forest py-2.5 text-base font-semibold text-forest-foreground hover:bg-forest/90"
          >
            {submitting ? t('updatePassword.updating') : t('updatePassword.submit')}
          </Button>
        </form>
        <HelpLine />
      </div>
    </AuthPhotoFrame>
  );
}

/** Someone in crisis may be locked out: help never needs an account. */
function HelpLine() {
  const { t } = useTranslation('auth');
  return (
    <p className="mt-14 text-center text-[15px] text-muted-foreground [@media(min-height:740px)]:max-lg:mt-24">
      {t('onboarding.step1.dangerLine')}{' '}
      <Link to="/get-help" className="inline-block rounded py-2.5 font-semibold text-forest underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {t('onboarding.step1.dangerLink')}
      </Link>
    </p>
  );
}
