import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Send, Download, ShieldCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { invokeFn } from '@/lib/invokeFn';
import { useAuth } from '@/lib/auth';
import { SHARING_AGREEMENT_VERSION, SHARING_INCLUDED, SHARING_EXCLUDED, validSharingSignature } from '@/lib/sharingAgreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { WhatYourTherapistSees, saveShareHistoryChoice } from '@/components/connection/WhatYourTherapistSees';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { BrandLoader } from '@/components/BrandLoader';
import { useToast } from '@/hooks/use-toast';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { usePageMeta } from '@/hooks/usePageMeta';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay, withParts } from '@/i18n/plain';

export default function ClientSharingAgreement() {
  const say = useSay();
  usePageMeta({ title: 'Sharing with your therapist | Theralink', description: 'Choose whether to share your history with your own therapist.' });
  const { user, profile } = useAuth(); const { toast } = useToast(); const location = useLocation(); const navigate = useNavigate();
  const draft = location.state as { therapistName?: string; therapistEmail?: string; note?: string } | null;
  const [name, setName] = useState(draft?.therapistName ?? ''); const [email, setEmail] = useState(draft?.therapistEmail ?? ''); const [note, setNote] = useState(draft?.note ?? '');
  // No typed signature: ticking the box is the consent, recorded with the
  // account's name and the time, so inviting your therapist is as simple as
  // accepting their invitation.
  const signature = (profile?.nickname || user?.email || say('Theralink member')).slice(0, 100);
  const [shareHistory, setShareHistory] = useState(false);
  const [agreed, setAgreed] = useState(false); const [busy, setBusy] = useState(false); const [delivery, setDelivery] = useState<{ sent: boolean; url?: string } | null>(null);
  const guard = useUnsavedChangesGuard(!delivery && note.trim().length > 0);
  const agreements = useQuery({ queryKey: ['sharing-agreements', user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return [];
    const { data, error } = await supabase.from('client_sharing_agreements').select('id,therapist_email,signed_name,agreement_version,signed_at,revoked_at').eq('client_user_id', user.id).order('signed_at', { ascending: false });
    if (error) throw new Error('Your agreements could not be loaded.');
    return data ?? [];
  } });
  const sign = async () => {
    if (!agreed || !validSharingSignature(signature) || busy) return;
    setBusy(true);
    if (user) await saveShareHistoryChoice(user.id, shareHistory);
    const { data, error } = await invokeFn<{ emailSent?: boolean; joinUrl?: string; error?: string }>('send-client-therapist-invite', { therapistName: name.trim(), therapistEmail: email.trim(), note: note.trim(), signedName: signature.trim(), agreementVersion: SHARING_AGREEMENT_VERSION, consentFullHistory: true });
    setBusy(false);
    if (error || data?.error) { toast({ title: say("Couldn't send the invitation"), description: data?.error === 'already_invited' ? say('Cancel the existing invitation before sending a new one.') : say('Please check the email address and try again.'), variant: 'destructive' }); return; }
    setDelivery({ sent: data?.emailSent === true, url: data?.joinUrl }); guard.allowNavigation(); void agreements.refetch();
  };
  const withdraw = async (id: string) => {
    if (!window.confirm('Withdraw sharing consent and disconnect this therapist? They will lose access in Theralink.')) return;
    const { error } = await supabase.rpc('revoke_client_sharing_agreement', { p_id: id });
    if (error) { toast({ title: say("Couldn't withdraw consent"), description: say('Please try again.'), variant: 'destructive' }); return; }
    toast({ title: say('Sharing consent withdrawn'), description: say('This therapist no longer has access through this connection.') }); void agreements.refetch();
  };
  const download = (agreement: NonNullable<typeof agreements.data>[number]) => {
    const text = `${say('Theralink client sharing agreement')}\n${say('Version')}: ${agreement.agreement_version}\n${say('Therapist')}: ${agreement.therapist_email}\n${say('Signed by')}: ${agreement.signed_name}\n${say('Signed')}: ${agreement.signed_at}\n${say('Withdrawn')}: ${agreement.revoked_at ?? say('Not withdrawn')}\n\n${say('What is included:')}\n${SHARING_INCLUDED.map((line) => say(line)).join('\n')}\n\n${say('What is excluded:')}\n${SHARING_EXCLUDED.map((line) => say(line)).join('\n')}\n\n${say('Sharing starts after your invited therapist accepts and is approved. You can withdraw consent and disconnect; this stops future access in Theralink, but does not erase records already lawfully retained by your therapist. Sharing is not live monitoring or emergency care. Your therapist may not use your account, change your entries, or use shared data for unrelated purposes.')}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); const link = document.createElement('a'); link.href = url; link.download = 'Theralink-sharing-agreement.txt'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0"><DesktopShell><main className="mx-auto w-full max-w-3xl space-y-7 px-4 py-8 sm:px-6"><Button variant="ghost" asChild><Link to="/my-therapist"><ArrowLeft className="mr-2 h-4 w-4" />{say('My therapist')}</Link></Button><header><ShieldCheck className="mb-3 h-7 w-7 text-primary" aria-hidden="true" /><h1 className="font-display text-3xl">{say('Sharing with your therapist')}</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">{say("This is optional. You do not need it to use Theralink or accept a therapist's invitation. It is needed only if you invite your own therapist here. You choose what they see, and you can change it in Privacy.")}</p><p className="mt-2 text-xs text-muted-foreground">{say('Consent version {{SHARING_AGREEMENT_VERSION}}', { SHARING_AGREEMENT_VERSION })}</p></header>
    <section className="space-y-4 border-t border-border pt-5"><h2 className="font-display text-xl">{say('Who you are inviting')}</h2><div className="space-y-2"><Label htmlFor="agreement-name">{say("Therapist's name")}</Label><Input id="agreement-name" value={name} onChange={e => setName(e.target.value)} maxLength={80} disabled={!!delivery} /></div><div className="space-y-2"><Label htmlFor="agreement-email">{say("Therapist's email")}</Label><Input id="agreement-email" type="email" value={email} onChange={e => { setEmail(e.target.value); setAgreed(false); }} maxLength={200} disabled={!!delivery} /></div><div className="space-y-2"><Label htmlFor="agreement-note">{say('A note for your therapist (optional)')}</Label><Input id="agreement-note" value={note} onChange={e => setNote(e.target.value)} maxLength={280} disabled={!!delivery} /></div><p className="text-sm leading-6 text-muted-foreground">{say('The invitation email contains your name and a joining link, not your health entries. Sharing begins only after this therapist accepts and is approved.')}</p></section>
    <section className="space-y-3 border-t border-border pt-5"><h2 className="font-display text-xl">{say('What they can see')}</h2><ul className="list-disc space-y-3 pl-5 text-sm leading-6">{SHARING_INCLUDED.map(s => <li key={s}>{say(s)}</li>)}</ul><p className="text-sm font-medium">{say('Sharing starts the day your therapist connects. You can share earlier entries later from My therapist, and stop sharing at any time by disconnecting.')}</p></section>
    <details className="space-y-3 border-t border-border pt-5"><summary className="cursor-pointer font-display text-xl">{say('What stays private')}</summary><ul className="list-disc space-y-3 pl-5 text-sm leading-6">{SHARING_EXCLUDED.map(s => <li key={s}>{say(s)}</li>)}<li>{say('They cannot sign in as you, change your personal entries, or use shared information for unrelated purposes.')}</li></ul></details>
    <details className="space-y-3 border-t border-border pt-5"><summary className="cursor-pointer font-display text-xl">{say('Stopping sharing and care boundaries')}</summary><p className="text-sm leading-6">{say('You may cancel an unanswered invitation or withdraw this agreement below. Withdrawal disconnects this therapist and stops their access in Theralink. It does not erase information they have already lawfully retained in their clinical records; ask them about their retention policy.')}</p><p className="text-sm leading-6">{withParts(say('Sharing does not mean your therapist monitors entries continuously, guarantees a response, or provides emergency care through Theralink. Agree response times directly with them. For immediate danger, use emergency services or <link>Get help</link>.'), { link: (words) => <Link to="/get-help" className="text-primary underline">{words}</Link> })}</p><p className="text-sm leading-6">{withParts(say('Your therapist remains responsible for professional confidentiality and clinical care. Inviting a therapist is optional; you can use Theralink without sharing. See our <link>privacy policy</link>.'), { link: (words) => <Link to="/privacy-policy" className="text-primary underline">{words}</Link> })}</p></details>
    {delivery ? <section role="status" className="space-y-3 border-t border-border pt-5"><h2 className="font-display text-xl">{say('Invitation sent')}</h2><p>{delivery.sent ? say('Your invitation email was accepted for sending to your therapist.') : say('Your agreement and invitation are saved, but the email was not sent. You can share the joining link privately.')}</p>{!delivery.sent && delivery.url && <Input aria-label={say('Therapist joining link')} readOnly value={delivery.url} />}<Button onClick={() => navigate('/my-therapist')}>{say('Return to my therapist')}</Button></section> : <form className="space-y-4 border-t border-border pt-5" onSubmit={e => { e.preventDefault(); void sign(); }}><h2 className="font-display text-xl">{say('Confirm and invite')}</h2><WhatYourTherapistSees shareHistory={shareHistory} onShareHistoryChange={setShareHistory} /><div className="flex items-start gap-3"><Checkbox id="agreement-consent" checked={agreed} onCheckedChange={v => setAgreed(v === true)} /><Label htmlFor="agreement-consent" className="text-sm leading-6">{say('I understand what my therapist will see, and I want to invite them.')}</Label></div><p className="text-xs leading-5 text-muted-foreground">{say("Your name, the therapist's email and the time will be saved as a record of your choice.")}</p><Button type="submit" disabled={busy || !agreed || !validSharingSignature(signature) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())}><Send className="mr-2 h-4 w-4" />{busy ? say('Sending…') : say('Send invitation')}</Button></form>}
    <section className="space-y-4 border-t border-border pt-5"><h2 className="font-display text-xl">{say('Your therapist invitations')}</h2>{agreements.isLoading ? <BrandLoader /> : agreements.error ? <p role="alert">{say('Your signed agreements could not be loaded.')}</p> : agreements.data?.length ? <ul className="divide-y divide-border">{agreements.data.map(a => <li key={a.id} className="space-y-3 py-4"><p className="break-all text-sm font-medium">{a.therapist_email}</p><p className="text-sm text-muted-foreground">{say('Confirmed by {{name}}', { name: a.signed_name })} · {new Date(a.signed_at).toLocaleString(dateLanguage())}{a.revoked_at ? say(' · Withdrawn') : ''}</p><div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => download(a)}><Download className="mr-2 h-4 w-4" />{say('Download agreement')}</Button>{!a.revoked_at && <Button variant="outline" size="sm" onClick={() => void withdraw(a.id)}>{say('Withdraw sharing consent')}</Button>}</div></li>)}</ul> : <p className="text-sm text-muted-foreground">{say('No invitations yet.')}</p>}</section>
    <UnsavedChangesDialog guard={guard} whatIsLost="your unsent invitation" />
  </main></DesktopShell><MobileBottomNav /></div>;
}