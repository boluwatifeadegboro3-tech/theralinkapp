import { BrandLoader } from '@/components/BrandLoader';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { RequestConnectionDialog } from '@/components/client/RequestConnectionDialog';
import { useSay } from '@/i18n/plain';

/**
 * One calm, inline way to redeem a therapist invite. Accepts a full invite
 * link, a full token, or the short code. All matching happens server-side in
 * `redeem_invite_code`, so the browser never has to guess which kind of code
 * it was given.
 *
 * Errors render underneath the field rather than as a red banner or toast.
 */

const REASON_KEYS = [
  'expired',
  'email_mismatch',
  'accepted',
  'declined',
  'cancelled',
  'revoked',
  'inviter_not_verified_therapist',
  'unauthenticated',
  'empty',
  'already_used',
] as const;

export function InviteCodeRedeemer({
  label,
  helper,
  onConnected,
  onSkip,
  onCodeChange,
  skipLabel,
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
  const say = useSay();
  const { t } = useTranslation('common');
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [connectedTo, setConnectedTo] = useState<string | null>(null);
  const [intakeFor, setIntakeFor] = useState<{ id: string; name: string } | null>(null);
  const [requestSentTo, setRequestSentTo] = useState<string | null>(null);

  const reasonText = (key: string) =>
    key === 'client_limit_reached'
      ? say("This therapist's client list is full right now, so you can't connect yet. They have been told that someone tried; please try again once they have made room.")
      : (REASON_KEYS as readonly string[]).includes(key)
      ? t(`inviteCodeRedeemer.reasons.${key}`)
      : t('inviteCodeRedeemer.fallbackError');

  const redeem = async () => {
    const value = code.trim();
    if (!value) {
      setError(t('inviteCodeRedeemer.reasons.empty'));
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { data, error: rpcError } = await supabase.rpc('redeem_invite_code' as any, { _code: value });
      const res = (data ?? {}) as { ok?: boolean; error?: string; therapist_user_id?: string; therapist_name?: string | null };
      if (!rpcError && res.error === 'needs_intake' && res.therapist_user_id) {
        setIntakeFor({ id: res.therapist_user_id, name: res.therapist_name || t('inviteCodeRedeemer.defaultTherapistName') });
        return;
      }
      if (rpcError || !res.ok) {
        setError(res.error ? reasonText(res.error) : t('inviteCodeRedeemer.fallbackError'));
        return;
      }
      const name = res.therapist_name ?? null;
      setConnectedTo(name || t('inviteCodeRedeemer.defaultTherapistName'));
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

  if (requestSentTo) {
    return (
      <div className={cn('flex items-start gap-2 rounded-2xl border border-primary/30 bg-primary/5 p-4', className)}>
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">{say('Request sent')}</p>
          <p className="text-xs text-muted-foreground">{say('{{requestSentTo}} will review your intake form and reply.', { requestSentTo })}</p>
        </div>
      </div>
    );
  }

  if (connectedTo) {
    return (
      <div
        className={cn(
          'flex items-start gap-2 rounded-2xl border border-primary/30 bg-primary/5 p-4',
          className,
        )}
      >
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">{t('inviteCodeRedeemer.connected')}</p>
          <p className="text-xs text-muted-foreground">{t('inviteCodeRedeemer.connectedTo', { name: connectedTo })}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor="invite-code">{label ?? t('inviteCodeRedeemer.label')}</Label>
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
          placeholder={t('inviteCodeRedeemer.placeholder')}
          maxLength={200}
          aria-invalid={!!error}
          aria-describedby={error ? 'invite-code-error' : helper !== '' ? 'invite-code-helper' : undefined}
        />
        <Button type="button" onClick={redeem} disabled={busy || code.trim().length === 0}>
          {busy ? <BrandLoader className="h-4 w-4 animate-spin" /> : t('inviteCodeRedeemer.connect')}
        </Button>
      </div>

      {error ? (
        <div className="space-y-2">
          <p id="invite-code-error" role="status" className="text-xs text-muted-foreground">
            {error}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={tryAgain}>
              {t('inviteCodeRedeemer.tryAgain')}
            </Button>
            {onSkip && (
              <Button type="button" variant="ghost" size="sm" onClick={onSkip}>
                {skipLabel ?? t('inviteCodeRedeemer.skipForNow')}
              </Button>
            )}
          </div>
        </div>
      ) : helper !== '' && (
        <p id="invite-code-helper" className="text-xs text-muted-foreground">
          {helper ?? t('inviteCodeRedeemer.helper')}
        </p>
      )}
      {intakeFor && (
        <RequestConnectionDialog
          open
          onOpenChange={(o) => { if (!o) setIntakeFor(null); }}
          therapistUserId={intakeFor.id}
          therapistName={intakeFor.name}
          onSubmitted={() => { setRequestSentTo(intakeFor.name); setIntakeFor(null); }}
        />
      )}
    </div>
  );
}
