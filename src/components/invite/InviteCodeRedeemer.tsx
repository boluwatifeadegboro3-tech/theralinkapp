import { useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

/**
 * One calm, inline way to redeem a therapist invite. Accepts a full invite
 * link, a full token, or the short code. All matching happens server-side in
 * `redeem_invite_code`, so the browser never has to guess which kind of code
 * it was given.
 *
 * Errors render underneath the field rather than as a red banner or toast.
 */

const REASONS: Record<string, string> = {
  expired: 'That invitation has expired. Ask your therapist to send a new one.',
  email_mismatch: 'That invite was sent to a different email address. Ask your therapist to resend it to this one.',
  accepted: 'That invitation has already been used. If you are not connected yet, ask for a new one.',
  declined: 'That invitation was declined. Ask your therapist to send a new one.',
  cancelled: 'That invitation was withdrawn. Ask your therapist to send a new one.',
  revoked: 'That invitation was withdrawn. Ask your therapist to send a new one.',
  inviter_not_verified_therapist:
    'That therapist is still being reviewed. You can connect once their account is approved.',
  unauthenticated: 'Please sign in again, then add the code.',
  empty: 'Add the code or link first.',
};

const FALLBACK =
  "That code didn't match. Check it, or ask your therapist to resend it. You can also add it later in Settings.";

export function InviteCodeRedeemer({
  label = 'Invite link or code',
  helper = 'Your therapist can share an invite link or short code from inside their Theralink account.',
  onConnected,
  onSkip,
  onCodeChange,
  skipLabel = 'Skip for now',
  className,
  autoFocus = false,
}: {
  label?: string;
  helper?: string;
  onConnected?: (therapistName: string | null) => void;
  onSkip?: () => void;
  /** Reports the live-typed value so a parent step can tell "empty" from "typed but not yet submitted." */
  onCodeChange?: (code: string) => void;
  skipLabel?: string;
  className?: string;
  autoFocus?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectedTo, setConnectedTo] = useState<string | null>(null);

  const redeem = async () => {
    const value = code.trim();
    if (!value) {
      setError(REASONS.empty);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data, error: rpcError } = await supabase.rpc('redeem_invite_code' as any, { _code: value });
      const res = (data ?? {}) as { ok?: boolean; error?: string; therapist_name?: string | null };
      if (rpcError || !res.ok) {
        setError((res.error && REASONS[res.error]) || FALLBACK);
        return;
      }
      const name = res.therapist_name ?? null;
      setConnectedTo(name || 'your therapist');
      onConnected?.(name);
    } finally {
      setBusy(false);
    }
  };

  const tryAgain = () => {
    setError(null);
    setCode('');
    onCodeChange?.('');
    inputRef.current?.focus();
  };

  if (connectedTo) {
    return (
      <div
        className={cn(
          'flex items-start gap-2 rounded-2xl border-[1.5px] border-primary/30 bg-primary/5 p-4',
          className,
        )}
      >
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">Connected</p>
          <p className="text-xs text-muted-foreground">You are now connected with {connectedTo}.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor="invite-code">{label}</Label>
      <div className="flex gap-2">
        <Input
          id="invite-code"
          ref={inputRef}
          value={code}
          autoFocus={autoFocus}
          onChange={(e) => {
            setCode(e.target.value);
            onCodeChange?.(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              redeem();
            }
          }}
          placeholder="Paste the link or 8-character code"
          maxLength={200}
          aria-invalid={!!error}
          aria-describedby={error ? 'invite-code-error' : 'invite-code-helper'}
        />
        <Button type="button" onClick={redeem} disabled={busy || code.trim().length === 0}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Connect'}
        </Button>
      </div>

      {error ? (
        <div className="space-y-2">
          <p id="invite-code-error" role="status" className="text-xs text-muted-foreground">
            {error}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={tryAgain}>
              Try again
            </Button>
            {onSkip && (
              <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
                {skipLabel}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <p id="invite-code-helper" className="text-xs text-muted-foreground">
          {helper}
        </p>
      )}
    </div>
  );
}
