import { useCallback, useEffect, useState } from 'react';
import { Send, Check, RotateCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { invokeFn } from '@/lib/invokeFn';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { Link, useNavigate } from 'react-router-dom';
import { SHARING_INCLUDED } from '@/lib/sharingAgreement';

/** What a therapist the client invites will be able to see once connected. */
export const SHARED_WITH_INVITED_THERAPIST = SHARING_INCLUDED;

type Invite = { id: string; therapist_name: string | null; therapist_email: string; status: string; created_at: string; sharing_agreement_id?: string | null };

const STATUS_LABEL: Record<string, string> = { sent: 'Sent', awaiting_approval: 'Waiting for their approval', accepted: 'Accepted' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteMyTherapistCard({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase
      .from('client_therapist_invites')
      .select('id, therapist_name, therapist_email, status, created_at, sharing_agreement_id')
      .eq('client_user_id', user.id)
      .in('status', ['sent', 'awaiting_approval', 'accepted'])
      .order('created_at', { ascending: false })
      .limit(5);
    setInvites((data as Invite[]) ?? []);
  }, [user]);
  useEffect(() => { void load(); }, [load]);

  const errorText = (code?: string) =>
    code === 'already_invited' ? 'You have already invited this therapist. You can send it again below.'
    : code === 'daily_invite_limit_reached' ? 'You can invite up to three therapists a day. Please try again tomorrow.'
    : code === 'email_not_confirmed' ? 'Please confirm your own email address first, then try again.'
    : code === 'agreement_required' ? 'Cancel this invitation and sign a sharing agreement before sending a new one.'
    : 'The invitation could not be sent. Please try again.';

  const send = async (resendInviteId: string) => {
    setBusy(resendInviteId);
    const { data, error } = await invokeFn<{ emailSent?: boolean; joinUrl?: string; error?: string }>('send-client-therapist-invite',
      { resendInviteId });
    setBusy(null);
    if (error || data?.error) {
      const code = data?.error ?? ((error as { context?: { error?: string } } | null)?.context?.error);
      toast({ title: 'Not sent', description: errorText(code), variant: 'destructive' });
      return;
    }
    toast({
      title: data?.emailSent === true ? 'Invitation emailed again' : 'Invitation saved, email not sent',
      description: data?.emailSent === true ? "We'll let you know when they join." : 'The email could not be sent. Your invitation is saved; review your signed agreement for the joining link.',
      variant: data?.emailSent === true ? 'default' : 'destructive',
    });
    void load();
  };

  const cancel = async (id: string) => {
    setBusy(id);
    const { error } = await supabase.from('client_therapist_invites').update({ status: 'cancelled' }).eq('id', id);
    if (error) toast({ title: "Couldn't cancel the invitation", description: 'Please try again.', variant: 'destructive' });
    setBusy(null);
    void load();
  };

  return (
    <div className={compact ? 'space-y-4' : 'rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4'}>
      {!compact && (
        <div>
          <h2 className="font-display text-xl text-foreground">Invite your own therapist</h2>
          <p className="mt-1 text-sm text-muted-foreground">Already seeing someone? Invite them to Theralink so they can support you between sessions.</p>
        </div>
      )}

      {invites.length > 0 && (
        <ul className="space-y-2" aria-label="Your invitations">
          {invites.map((inv) => (
            <li key={inv.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{inv.therapist_name || inv.therapist_email}</p>
                <p className="text-xs text-muted-foreground">{STATUS_LABEL[inv.status] ?? inv.status}</p>
              </div>
              {inv.status === 'sent' && (
                <>
                  {inv.sharing_agreement_id && <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => send(inv.id)}><RotateCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />Send again</Button>}
                  <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => cancel(inv.id)} aria-label={`Cancel invitation to ${inv.therapist_name || inv.therapist_email}`}><X className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="inv-name">Their name</Label>
          <Input id="inv-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="e.g. Dr Amara Okafor" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inv-email">Their email</Label>
          <Input id="inv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} placeholder="name@practice.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inv-note">A short note <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Input id="inv-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} />
        </div>
      </div>

      <div className="rounded-xl bg-muted/50 p-4">
        <p className="text-sm font-medium text-foreground">This optional invitation gives your therapist full-history access.</p>
        <details className="mt-3"><summary className="cursor-pointer text-sm font-medium">What full-history access includes</summary><ul className="mt-2 space-y-2 text-sm text-muted-foreground">
          {SHARED_WITH_INVITED_THERAPIST.map((s) => (
            <li key={s} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />{s}</li>
          ))}
        </ul></details>
        <p className="mt-2 text-xs text-muted-foreground">You can disconnect at any time, and they will stop seeing your history.</p>
        <p className="mt-3 text-sm text-foreground">You can use Theralink without this. Review the information you would share before sending.</p>
      </div>

      <Button className="w-full" disabled={busy !== null || !EMAIL_RE.test(email.trim())} onClick={() => navigate('/client-sharing-agreement', { state: { therapistName: name.trim(), therapistEmail: email.trim(), note: note.trim() } })}>
        <Send className="mr-2 h-4 w-4" aria-hidden="true" />Review sharing choice
      </Button>
      <Button variant="ghost" asChild><Link to="/client-sharing-agreement">Your signed agreements</Link></Button>
    </div>
  );
}
