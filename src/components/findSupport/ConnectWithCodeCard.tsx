import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

/** Lets someone who already has an account connect to their Theralink therapist with the therapist's code. A therapist's link (/join/…) works the same way when opened while signed in. */
export function ConnectWithCodeCard() {
  const { toast } = useToast();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.rpc('redeem_invite_code' as never, { _code: trimmed } as never);
      const res = (data ?? {}) as { ok?: boolean; therapist_name?: string | null };
      if (error || !res.ok) {
        toast({ title: "That code didn't work", description: 'Check the code with your therapist and try again.', variant: 'destructive' });
      } else {
        toast({ title: 'Connected', description: `You're now connected to ${res.therapist_name || 'your therapist'}.` });
        setCode('');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-foreground">Already have a therapist on Theralink?</h2>
      </div>
      <p className="text-xs text-muted-foreground">Enter the code they gave you, or open the link they sent while signed in.</p>
      <div className="flex gap-2">
        <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Therapist code" aria-label="Therapist code" className="rounded-full" maxLength={40} />
        <Button type="submit" disabled={busy || !code.trim()} className="rounded-full shrink-0">Connect</Button>
      </div>
    </form>
  );
}
