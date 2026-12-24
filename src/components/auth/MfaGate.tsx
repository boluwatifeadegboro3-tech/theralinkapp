import { BrandLoader } from '@/components/BrandLoader';
import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSay } from '@/i18n/plain';

/**
 * Full-screen lock shown whenever a signed-in session still owes a two-step
 * code. Nothing else in the app renders until the code is accepted.
 */
export function MfaGate({
  onVerify,
  onSignOut,
}: {
  onVerify: (code: string) => Promise<{ error: Error | null }>;
  onSignOut: () => void;
}) {
  const say = useSay();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setError(say('Enter the 6-digit code from your authenticator app.')); return; }
    setBusy(true);
    setError(null);
    const { error } = await onVerify(code);
    setBusy(false);
    if (error) { setError(say('That code was not accepted. Check your authenticator app and try again.')); setCode(''); }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-6">
        <div className="space-y-2 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          <h1 className="text-xl font-semibold text-foreground">{say('Two-step verification')}</h1>
          <p className="text-sm text-muted-foreground">{say('Enter the code from your authenticator app to continue.')}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="mfa-gate-code">{say('Verification code')}</Label>
          <Input
            id="mfa-gate-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="text-center text-lg tracking-[0.4em]"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? <BrandLoader className="h-4 w-4 animate-spin" /> : say('Verify and continue')}
        </Button>
        <Button type="button" variant="ghost" className="w-full" onClick={onSignOut}>
          {say('Sign out')}
        </Button>
      </form>
    </main>
  );
}
