import { useEffect, useState } from 'react';
import { ShieldCheck, ShieldAlert, KeyRound, Loader2, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type FactorRow = { id: string; status: string; friendly_name?: string | null };

export function TwoStepVerificationCard() {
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
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (error) {
      console.error(error);
    } else {
      setFactors((data?.totp ?? []) as FactorRow[]);
    }
    setLoading(false);
    window.dispatchEvent(new CustomEvent('security:rechecked'));
  };

  useEffect(() => {
    loadFactors();
  }, []);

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
        toast({ title: 'Already enabled', description: 'Two-step verification is already on for this account.' });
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
      toast({ title: 'Could not start enrolment', description: e.message, variant: 'destructive' });
    } finally {
      setEnrolling(false);
    }
  };

  const verifyEnrol = async () => {
    if (!factorId || code.length < 6) return;
    setVerifying(true);
    try {
      const { data: challenge, error: cErr } = await supabase.auth.mfa.challenge({ factorId });
      if (cErr) throw cErr;
      const { error: vErr } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
      if (vErr) throw vErr;
      toast({ title: 'Two-step verification enabled', description: 'You will be asked for a code on next sign-in.' });
      setDialogOpen(false);
      setCode('');
      setQr(null);
      setSecret(null);
      setFactorId(null);
      await loadFactors();
    } catch (e: any) {
      toast({ title: 'Verification failed', description: e.message, variant: 'destructive' });
    } finally {
      setVerifying(false);
    }
  };

  const disable = async () => {
    const verifiedFactor = factors.find((f) => f.status === 'verified');
    if (!verifiedFactor) return;
    if (!confirm('Turn off two-step verification? This reduces your account security.')) return;
    const { error } = await supabase.auth.mfa.unenroll({ factorId: verifiedFactor.id });
    if (error) {
      toast({ title: 'Could not disable', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Two-step verification turned off' });
      await loadFactors();
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {verified ? (
              <ShieldCheck className="h-5 w-5 text-primary" />
            ) : (
              <ShieldAlert className="h-5 w-5 text-primary" />
            )}
            Two-step verification
          </CardTitle>
          <CardDescription>
            Add an extra code from an authenticator app on every sign-in. Strongly recommended for
            therapist accounts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Checking…
            </div>
          ) : verified ? (
            <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
              <div className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-primary" />
                <span className="text-foreground font-medium">Enabled</span>
              </div>
              <Button variant="outline" size="sm" onClick={disable}>
                Turn off
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between rounded-lg bg-muted/30 p-3">
              <div className="text-sm text-muted-foreground">Not enabled</div>
              <Button size="sm" onClick={startEnroll} disabled={enrolling}>
                {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Set up'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set up two-step verification</DialogTitle>
            <DialogDescription>
              Scan the QR code with an authenticator app (1Password, Authy, Google Authenticator),
              then enter the 6-digit code it shows.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {qr && (
              <div className="flex justify-center">
                <img src={qr} alt="Two-step verification QR code" className="h-44 w-44 rounded-md border border-card-border" />
              </div>
            )}
            {secret && (
              <div className="text-xs text-muted-foreground text-center">
                Or enter this code manually:{' '}
                <code className="font-mono text-foreground bg-muted px-1.5 py-0.5 rounded">{secret}</code>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="totp-code">6-digit code</Label>
              <Input
                id="totp-code"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={verifyEnrol} disabled={verifying || code.length !== 6}>
                {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify & enable'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
