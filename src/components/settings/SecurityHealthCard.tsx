import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2, Loader2, Mail, KeyRound, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Severity = 'warn' | 'info';

interface Check {
  id: string;
  title: string;
  detail: string;
  severity: Severity;
  fixLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  onFix: () => void | Promise<void>;
}

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function SecurityHealthCard() {
  const { t } = useTranslation('settings');
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [checks, setChecks] = useState<Check[]>([]);
  const [resending, setResending] = useState(false);

  const requestEnroll2FA = () => {
    document.getElementById('two-step-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.dispatchEvent(new CustomEvent('security:enroll-2fa'));
  };
  const requestChangePassword = () => {
    document.getElementById('password-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.dispatchEvent(new CustomEvent('security:open-password'));
  };

  const resendVerification = async (email: string) => {
    setResending(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      if (error) throw error;
      toast({ title: t('securityHealthCard.toasts.verificationSentTitle'), description: t('securityHealthCard.toasts.verificationSentDescription', { email }) });
    } catch (e: any) {
      toast({ title: t('securityHealthCard.toasts.resendFailedTitle'), description: e.message, variant: 'destructive' });
    } finally {
      setResending(false);
    }
  };

  const reAuthenticate = async () => {
    await supabase.auth.signOut();
    navigate('/auth?redirect=/settings');
  };

  const runChecks = async () => {
    setLoading(true);
    try {
      await runChecksInner();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const runChecksInner = async () => {
    const next: Check[] = [];

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;

    // 1. Email verified
    if (user && !user.email_confirmed_at && user.email) {
      const email = user.email;
      next.push({
        id: 'email',
        title: t('securityHealthCard.checks.emailNotVerified.title'),
        detail: t('securityHealthCard.checks.emailNotVerified.detail'),
        severity: 'warn',
        icon: Mail,
        fixLabel: resending ? t('securityHealthCard.checks.sending') : t('securityHealthCard.checks.resendLink'),
        onFix: () => resendVerification(email),
      });
    }

    // 2. 2FA off
    const { data: mfa } = await supabase.auth.mfa.listFactors();
    const has2FA = (mfa?.totp ?? []).some((f) => f.status === 'verified');
    if (false && !has2FA) {
      next.push({
        id: '2fa',
        title: t('securityHealthCard.checks.twoStepOff.title'),
        detail: t('securityHealthCard.checks.twoStepOff.detail'),
        severity: 'warn',
        icon: ShieldAlert,
        fixLabel: t('securityHealthCard.checks.turnOn'),
        onFix: requestEnroll2FA,
      });
    }

    // 3. Stale sign-in
    const lastSignIn = user?.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : 0;
    if (lastSignIn && Date.now() - lastSignIn > THIRTY_DAYS_MS) {
      next.push({
        id: 'stale',
        title: t('securityHealthCard.checks.staleSignIn.title'),
        detail: t('securityHealthCard.checks.staleSignIn.detail'),
        severity: 'info',
        icon: RefreshCw,
        fixLabel: t('securityHealthCard.checks.reauthenticate'),
        onFix: reAuthenticate,
      });
    }

    // 4. Password rotation suggestion (info only — based on session creation time)
    // We can't read the password itself, so we surface a soft prompt to update if the
    // session is the only signal we have and they haven't recently changed it.
    // Skipped intentionally to avoid noise unless explicitly requested.

    setChecks(next);
  };

  useEffect(() => {
    runChecks();
    const onChanged = () => runChecks();
    window.addEventListener('security:rechecked', onChanged);
    return () => window.removeEventListener('security:rechecked', onChanged);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Always-visible "Change password" affordance, even when no issue
  const changePasswordRow: Check = {
    id: 'change-password',
    title: t('securityHealthCard.checks.changePassword.title'),
    detail: t('securityHealthCard.checks.changePassword.detail'),
    severity: 'info',
    icon: KeyRound,
    fixLabel: t('securityHealthCard.checks.change'),
    onFix: requestChangePassword,
  };

  const allClear = !loading && checks.length === 0;

  if (loading || allClear) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {allClear ? (
            <ShieldCheck className="h-5 w-5 text-success" />
          ) : (
            <ShieldAlert className="h-5 w-5 text-primary" />
          )}
          {t('securityHealthCard.title')}
        </CardTitle>
        <CardDescription>
          {allClear
            ? t('securityHealthCard.descriptionAllClear')
            : t('securityHealthCard.descriptionIssues')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> {t('securityHealthCard.checking')}
          </div>
        ) : (
          <>
            {allClear && (
              <div className="flex items-center gap-2 rounded-lg bg-success/10 p-3 text-sm">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <span className="text-foreground">{t('securityHealthCard.allClear')}</span>
              </div>
            )}
            {checks.map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.id}
                  className={cn(
                    'flex items-start justify-between gap-3 rounded-lg p-3',
                    c.severity === 'warn' ? 'bg-warning/10 border border-warning/30' : 'bg-muted/30',
                  )}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon
                      className={cn(
                        'h-4 w-4 mt-0.5 shrink-0',
                        c.severity === 'warn' ? 'text-warning' : 'text-muted-foreground',
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{c.title}</p>
                      <p className="text-xs text-muted-foreground">{c.detail}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={c.severity === 'warn' ? 'default' : 'outline'}
                    onClick={() => c.onFix()}
                    disabled={c.id === 'email' && resending}
                    className="shrink-0"
                  >
                    {c.id === 'email' && resending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      c.fixLabel
                    )}
                  </Button>
                </div>
              );
            })}
            {/* Always-on row */}
            {(() => {
              const Icon = changePasswordRow.icon;
              return (
                <div className="flex items-start justify-between gap-3 rounded-lg bg-muted/30 p-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <Icon className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{changePasswordRow.title}</p>
                      <p className="text-xs text-muted-foreground">{changePasswordRow.detail}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => changePasswordRow.onFix()} className="shrink-0">
                    {changePasswordRow.fixLabel}
                  </Button>
                </div>
              );
            })()}
          </>
        )}
      </CardContent>
    </Card>
  );
}
