import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, KeyRound, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type FactorRow = { id: string; status: string; friendly_name?: string | null };

export function TwoStepVerificationCard() {
  const { t } = useTranslation(['settings', 'common']);
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [factors, setFactors] = useState<FactorRow[]>([]);
  const [enrolling, setEnrolling] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const loadFactors = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) {
        console.error(error);
      } else {
        setFactors((data?.totp ?? []) as FactorRow[]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      window.dispatchEvent(new CustomEvent('security:rechecked'));
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadFactors();
  }, []);

  const startEnroll = async () => {
    setEnrolling(true);
    try {
      // If a previous half-enrolled (unverified) Theralink factor exists,
      // Supabase rejects re-enrolment with "friendly name already exists".
      // Quietly clean it up first, then start a fresh enrolment.
      const { data: existing } = await supabase.auth.mfa.listFactors();
      const totpFactors = (existing?.totp ?? []) as FactorRow[];
      const verifiedFactor = totpFactors.find((f) => f.status === 'verified');
      if (verifiedFactor) {
        toast({ title: t('twoStepVerificationCard.toasts.alreadyEnabledTitle'), description: t('twoStepVerificationCard.toasts.alreadyEnabledDescription') });
        setEnrolling(false);
        await loadFactors();
        return;
      }
      const stale = totpFactors.find((f) => f.status !== 'verified');
      if (stale) {
        await supabase.auth.mfa.unenroll({ factorId: stale.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Theralink TOTP' });
      if (error) throw error;
      setFactorId(data.id);
      setQr(data.totp.qr_code);
      setSecret(data.totp.secret);
      setDialogOpen(true);
    } catch (e: any) {
      toast({ title: t('twoStepVerificationCard.toasts.enrollFailedTitle'), description: e.message, variant: 'destructive' });
    } finally {
      setEnrolling(false);
    }
  };

  useEffect(() => {
    const onEnroll = () => {
      if (!factors.some((f) => f.status === 'verified')) {
        startEnroll();
      }
    };
    window.addEventListener('security:enroll-2fa', onEnroll);
    return () => window.removeEventListener('security:enroll-2fa', onEnroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [factors]);

  const verified = factors.some((f) => f.status === 'verified');

  const verifyEnrol = async () => {
    if (!factorId || code.length < 6) return;
    setVerifying(true);
    try {
      const { data: challenge, error: cErr } = await supabase.auth.mfa.challenge({ factorId });
      if (cErr) throw cErr;
      const { error: vErr } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (vErr) throw vErr;
      toast({ title: t('twoStepVerificationCard.toasts.enabledTitle'), description: t('twoStepVerificationCard.toasts.enabledDescription') });
      setDialogOpen(false);
      setCode('');
      setQr(null);
      setSecret(null);
      setFactorId(null);
      await loadFactors();
    } catch (e: any) {
      toast({ title: t('twoStepVerificationCard.toasts.verificationFailedTitle'), description: e.message, variant: 'destructive' });
    } finally {
      setVerifying(false);
    }
  };

  const disable = async () => {
    const verifiedFactor = factors.find((f) => f.status === 'verified');
    if (!verifiedFactor) return;
    if (!confirm(t('twoStepVerificationCard.confirmDisable'))) return;
    const { error } = await supabase.auth.mfa.unenroll({ factorId: verifiedFactor.id });
    if (error) {
      toast({ title: t('twoStepVerificationCard.toasts.disableFailedTitle'), description: error.message, variant: 'destructive' });
    } else {
      toast({ title: t('twoStepVerificationCard.toasts.disabledTitle') });
      await loadFactors();
    }
  };

  return (
    <>
      <Card id="two-step-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {verified ? (
              <ShieldCheck className="h-5 w-5 text-primary" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-primary" />
            )}
            {t('twoStepVerificationCard.title')}
          </CardTitle>
          <CardDescription>
            {t('twoStepVerificationCard.description')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BrandLoader className="h-4 w-4 animate-spin" /> {t('twoStepVerificationCard.checking')}
            </div>
          ) : verified ? (
            <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
              <div className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-primary" />
                <span className="text-foreground font-medium">{t('twoStepVerificationCard.enabledLabel')}</span>
              </div>
              <Button variant="outline" size="sm" onClick={disable}>
                {t('twoStepVerificationCard.turnOff')}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
              <div className="text-sm text-muted-foreground">{t('twoStepVerificationCard.notEnabledLabel')}</div>
              <Button size="sm" onClick={startEnroll} disabled={enrolling}>
                {enrolling ? <BrandLoader className="h-4 w-4 animate-spin" /> : t('twoStepVerificationCard.setUp')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('twoStepVerificationCard.dialog.title')}</DialogTitle>
            <DialogDescription>
              {t('twoStepVerificationCard.dialog.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {qr && (
              <div className="flex justify-center">
                <img src={qr} alt={t('twoStepVerificationCard.qrAlt')} className="h-44 w-44 rounded-md border border-card-border" />
              </div>
            )}
            {secret && (
              <div className="text-xs text-muted-foreground text-center">
                {t('twoStepVerificationCard.manualCodeLabel')}{' '}
                <code className="font-mono text-foreground bg-muted px-1.5 py-0.5 rounded">{secret}</code>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="totp-code">{t('twoStepVerificationCard.codeLabel')}</Label>
              <Input
                id="totp-code"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder={t('twoStepVerificationCard.codePlaceholder')}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>{t('common:actions.cancel')}</Button>
              <Button onClick={verifyEnrol} disabled={verifying || code.length !== 6}>
                {verifying ? <BrandLoader className="h-4 w-4 animate-spin" /> : t('twoStepVerificationCard.verifyAndEnable')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
