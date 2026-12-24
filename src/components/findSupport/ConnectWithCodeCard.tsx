import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RequestConnectionDialog } from '@/components/client/RequestConnectionDialog';
import { useSay } from '@/i18n/plain';

type RedeemResult = { ok?: boolean; error?: string; therapist_user_id?: string; therapist_name?: string | null };

/** Connect with a therapist's code. Shared codes open the intake form first; the therapist reviews it before connecting. */
export function ConnectWithCodeCard({ compact = false }: { compact?: boolean } = {}) {
  const say = useSay();
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [intakeFor, setIntakeFor] = useState<{ id: string; name: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('redeem_invite_code' as never, { _code: trimmed } as never);
      const res = (data ?? {}) as RedeemResult;
      if (!error && res.error === 'needs_intake' && res.therapist_user_id) {
        setIntakeFor({ id: res.therapist_user_id, name: res.therapist_name || say('your therapist') });
      } else if (!error && res.error === 'client_limit_reached') {
        toast({ title: say("You can't connect yet"), description: say("This therapist's client list is full right now, so you can't connect yet. They have been told that someone tried; please try again once they have made room."), variant: 'destructive' });
      } else if (error || !res.ok) {
        toast({ title: say("That code didn't work"), description: say('Check the code with your therapist and try again.'), variant: 'destructive' });
      } else {
        toast({ title: say('Connected'), description: res.therapist_name ? say("You're now connected to {{name}}.", { name: res.therapist_name }) : say("You're now connected to your therapist.") });
        setCode('');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <form onSubmit={submit} className={compact ? 'space-y-3' : 'rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3'}>
        {!compact && <><div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-foreground">{say('Already have a therapist on Theralink?')}</h2>
        </div>
        <p className="text-xs text-muted-foreground">{say("Enter the code they gave you. You'll fill in a short intake form so they can review it before connecting.")}</p></>}
        <div className="flex gap-2">
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder={say('Therapist code')} aria-label={say('Therapist code')} className="rounded-full" maxLength={40} />
          <Button type="submit" disabled={busy || !code.trim()} className="rounded-full shrink-0">{say('Continue')}</Button>
        </div>
      </form>
      {intakeFor && (
        <RequestConnectionDialog
          open
          onOpenChange={(o) => { if (!o) setIntakeFor(null); }}
          therapistUserId={intakeFor.id}
          therapistName={intakeFor.name}
          onSubmitted={() => {
            setIntakeFor(null);
            setCode('');
            toast({ title: say('Request sent'), description: say('{{name}} will review your intake and reply.', { name: intakeFor.name }) });
          }}
        />
      )}
    </>
  );
}
