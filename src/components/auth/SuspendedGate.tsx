import { ShieldOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

/**
 * Full-screen lock shown whenever the signed-in account is banned or
 * currently suspended (THERALINK_MASTER_ROADMAP.md Phase 8, priority 13 --
 * `admin_set_user_moderation` already writes `profiles.is_banned`/
 * `suspended_until`, and the profile row (already fetched via `select('*')`
 * in auth.tsx) already carries both, but nothing anywhere actually acted on
 * them -- an admin pressing "Ban" or "Suspend" updated the database and
 * nothing else. This is the enforcement point. Nothing else in the app
 * renders while this is active, matching MfaGate's pattern for the other
 * full-app lock this codebase already has.
 */
export function SuspendedGate({
  isBanned,
  reason,
  suspendedUntil,
  onSignOut,
}: {
  isBanned: boolean;
  reason: string | null;
  /** Only meaningful for a time-boxed suspension, not a ban. */
  suspendedUntil: string | null;
  onSignOut: () => void;
}) {
  const say = useSay();
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm space-y-6 text-center">
        <ShieldOff className="mx-auto h-10 w-10 text-destructive" />
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-foreground">
            {isBanned ? say('Your account has been banned') : say('Your account is temporarily suspended')}
          </h1>
          {!isBanned && suspendedUntil && (
            <p className="text-sm text-muted-foreground">
              {say("You'll be able to sign back in after {{date}}.", { date: new Date(suspendedUntil).toLocaleString(dateLanguage()) })}
            </p>
          )}
          {reason && (
            <p className="text-sm text-muted-foreground">{say('Reason given: {{reason}}', { reason })}</p>
          )}
          <p className="text-sm text-muted-foreground">
            {say('If you believe this is a mistake, contact support.')}
          </p>
        </div>
        <Button type="button" variant="outline" className="w-full" onClick={onSignOut}>
          {say('Sign out')}
        </Button>
      </div>
    </main>
  );
}
