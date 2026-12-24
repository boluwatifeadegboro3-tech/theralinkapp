import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';

/** Reasons the server gives, in its own words, so they can be translated too. */
const SERVER_REASONS = [
  'Invalid or expired invite code',
  'No available seats. Please contact the administrator.',
  'You already belong to an organization',
  'Organization does not have a valid license',
];
const UNKNOWN_REASON = 'Unable to join. Please check your code and try again.';

export function JoinOrganisationSection() {
  const { user, profile, refreshProfile } = useAuth();
  const say = useSay();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [joined, setJoined] = useState(false);
  if (!user) return null;
  const connected = joined || Boolean(profile?.organization_id);
  return (
    <section aria-labelledby="join-organisation-heading" className="space-y-4 border-y border-border py-5">
      <h2 id="join-organisation-heading" className="flex items-center gap-2 text-lg font-medium text-foreground"><Building2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />{connected ? say('Your organisation') : say('Join an organisation')}</h2>
      {connected ? <p role="status" className="text-sm text-muted-foreground">{say('Your account is connected to an organisation.')}</p> : (
        <form className="space-y-3" onSubmit={async (e) => {
          e.preventDefault();
          if (busy || !code.trim()) return;
          setBusy(true); setError('');
          try {
            const result = await supabase.rpc('join_organization_via_invite', { p_code: code.trim().toUpperCase() });
            if (result.error) throw result.error;
            setJoined(true); setCode('');
            await refreshProfile();
          } catch (err) {
            const reason = typeof err === 'object' && err && 'message' in err ? String(err.message) : '';
            setError(say(SERVER_REASONS.includes(reason) ? reason : UNKNOWN_REASON));;
          } finally { setBusy(false); }
        }}>
          <Label htmlFor="organisation-invite">{say('Organisation invite code')}</Label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input id="organisation-invite" value={code} onChange={(e) => setCode(e.target.value)} maxLength={100} autoComplete="off" aria-invalid={Boolean(error)} aria-describedby={error ? 'organisation-join-error' : undefined} className="min-w-0 flex-1" />
            <Button type="submit" disabled={busy || !code.trim()}>{busy ? say('Joining…') : say('Join organisation')}</Button>
          </div>
          {error && <p id="organisation-join-error" role="alert" className="break-words text-sm text-destructive">{error}</p>}
        </form>
      )}
    </section>
  );
}