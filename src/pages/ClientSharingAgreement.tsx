import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { invokeFn } from '@/lib/invokeFn';
import { useAuth } from '@/lib/auth';
import { EARLIER_AGREEMENTS, SHARING_AGREEMENT_VERSION, sharingAgreementWords, validSharingSignature } from '@/lib/sharingAgreement';
import { inviteErrorCode, inviteErrorText } from '@/lib/therapistInviteErrors';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { ShareOlderEntries, saveShareHistoryChoice, useConnectSharing } from '@/components/connection/WhatYourTherapistSees';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useToast } from '@/hooks/use-toast';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { usePageMeta } from '@/hooks/usePageMeta';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay, withParts } from '@/i18n/plain';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group border-t border-border">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-3 rounded-lg px-1 font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <span className="flex-1">{title}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-forest transition-transform group-open:rotate-180 dark:text-foreground" aria-hidden="true" />
      </summary>
      <div className="space-y-4 px-1 pb-5 text-[15px] leading-relaxed text-muted-foreground">{children}</div>
    </details>
  );
}

function Points({ lines }: { lines: readonly string[] }) {
  return <ul className="list-disc space-y-2 pl-5">{lines.map((line) => <li key={line}>{line}</li>)}</ul>;
}

export default function ClientSharingAgreement() {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  usePageMeta({ title: `${say('Invite your therapist')} | Theralink`, description: say('Once they join, you choose which entries they see.') });
  const words = sharingAgreementWords(say, (key) => t(key));
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const draft = location.state as { therapistName?: string; therapistEmail?: string; note?: string } | null;
  const [name, setName] = useState(draft?.therapistName ?? '');
  const [email, setEmail] = useState(draft?.therapistEmail ?? '');
  const [note, setNote] = useState(draft?.note ?? '');
  // No typed signature: ticking the box is the consent, recorded with the
  // account's name and the time, so inviting your therapist is as simple as
  // accepting their invitation.
  const signature = (profile?.nickname || user?.email || say('Theralink member')).slice(0, 100);
  const [shareHistory, setShareHistory] = useState(false);
  const { choice, hasEarlier } = useConnectSharing(true);
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<{ sent: boolean; url?: string } | null>(null);
  const guard = useUnsavedChangesGuard(!delivery && note.trim().length > 0);

  const agreements = useQuery({
    queryKey: ['sharing-agreements', user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from('client_sharing_agreements')
        .select('id,therapist_email,signed_name,agreement_version,signed_at,revoked_at')
        .eq('client_user_id', user.id).order('signed_at', { ascending: false });
      if (error) throw new Error('Your agreements could not be loaded.');
      return data ?? [];
    },
  });

  const send = async () => {
    if (!agreed || !validSharingSignature(signature) || busy) return;
    setBusy(true);
    if (user) await saveShareHistoryChoice(user.id, shareHistory);
    const { data, error } = await invokeFn<{ emailSent?: boolean; joinUrl?: string; error?: string }>('send-client-therapist-invite', {
      therapistName: name.trim(), therapistEmail: email.trim(), note: note.trim(),
      signedName: signature.trim(), agreementVersion: SHARING_AGREEMENT_VERSION, consentFullHistory: true,
    });
    if (error || data?.error) {
      const code = await inviteErrorCode(data, error);
      setBusy(false);
      toast({ title: say("Couldn't send the invitation"), description: code === 'already_invited' ? say('Cancel the existing invitation before sending a new one.') : inviteErrorText(say, code === 'agreement_required' ? undefined : code), variant: 'destructive' });
      return;
    }
    setBusy(false);
    setDelivery({ sent: data?.emailSent === true, url: data?.joinUrl });
    guard.allowNavigation();
    void agreements.refetch();
  };

  const withdraw = async (id: string) => {
    const { error } = await supabase.rpc('revoke_client_sharing_agreement', { p_id: id });
    if (error) { toast({ title: say("Couldn't withdraw consent"), description: say('Please try again.'), variant: 'destructive' }); return; }
    toast({ title: say('Sharing consent withdrawn'), description: say('This therapist no longer has access through this connection.') });
    void agreements.refetch();
  };

  const download = (agreement: NonNullable<typeof agreements.data>[number]) => {
    const earlier = EARLIER_AGREEMENTS[agreement.agreement_version];
    const included = earlier ? earlier.included.map((line) => say(line)) : [...words.always, ...words.chosen.map((line) => `${say('Only if you choose to share them')}: ${line}`)];
    const excluded = earlier ? earlier.excluded.map((line) => say(line)) : words.excluded;
    const text = `${say('Theralink client sharing agreement')}\n${say('Version')}: ${agreement.agreement_version}\n${say('Therapist')}: ${agreement.therapist_email}\n${say('Signed by')}: ${agreement.signed_name}\n${say('Signed')}: ${agreement.signed_at}\n${say('Withdrawn')}: ${agreement.revoked_at ?? say('Not withdrawn')}\n\n${say('What is included:')}\n${included.join('\n')}\n\n${say('What is excluded:')}\n${excluded.join('\n')}\n\n${say('Sharing starts after your invited therapist accepts and is approved. You can withdraw consent and disconnect; this stops future access in Theralink, but does not erase records already lawfully retained by your therapist. Sharing is not live monitoring or emergency care. Your therapist may not use your account, change your entries, or use shared data for unrelated purposes.')}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Theralink-sharing-agreement.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const input = 'h-12 rounded-[18px] bg-card px-4 text-[16px]';
  const title = 'font-display text-[32px] leading-tight text-foreground';

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main>
          {/* One level down, so the full-width rule for page columns leaves this one narrow. */}
          <div><div className="mx-auto w-full max-w-xl px-5 pb-12 pt-4">
            <SmartBackButton fallback="/my-therapist" label="" ariaLabel={say('My therapist')} size="icon" />
            {delivery ? (
              <section role="status" className="mt-4 space-y-5">
                <h1 className={title}>{say('Invitation sent')}</h1>
                <p className="text-[16px] leading-relaxed text-muted-foreground">{delivery.sent ? say('Your invitation email was accepted for sending to your therapist.') : say('Your agreement and invitation are saved, but the email was not sent. You can share the joining link privately.')}</p>
                {!delivery.sent && delivery.url && <Input aria-label={say('Therapist joining link')} readOnly value={delivery.url} className={input} />}
                <Button className="h-12 w-full rounded-full text-[16px]" onClick={() => navigate('/my-therapist')}>{say('Return to my therapist')}</Button>
              </section>
            ) : (
              <form className="mt-4" onSubmit={(e) => { e.preventDefault(); void send(); }}>
                <h1 className={title}>{say('Invite your therapist')}</h1>
                <div className="mt-5 space-y-4">
                  <div className="space-y-2"><Label htmlFor="agreement-name" className="text-[15px] font-normal">{say('Their name')}</Label><Input id="agreement-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={input} /></div>
                  <div className="space-y-2"><Label htmlFor="agreement-email" className="text-[15px] font-normal">{say('Their email')}</Label><Input id="agreement-email" type="email" autoComplete="off" value={email} onChange={(e) => { setEmail(e.target.value); setAgreed(false); }} maxLength={200} className={input} /></div>
                  <div className="space-y-2"><Label htmlFor="agreement-note" className="text-[15px] font-normal">{say('A note for your therapist (optional)')}</Label><Input id="agreement-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} className={input} /></div>
                </div>

                <ul className="my-6 divide-y divide-primary-foreground/20 rounded-[22px] bg-forest px-5 py-2 text-primary-foreground">
                  <li className="py-3">{say('Nothing is shared when you send this.')}</li>
                  <li className="py-3">{choice === null || choice === 'undecided' ? say('Once they join, you choose which entries they see.') : say('Once they join, they see the entries you chose to share in Privacy.')}</li>
                  <li className="py-3">{say('You can stop at any time.')}</li>
                </ul>

                {hasEarlier && <div className="mb-6"><ShareOlderEntries checked={shareHistory} onChange={setShareHistory} /></div>}

                <Fold title={say('What they can see')}>
                  <div className="space-y-2"><h2 className="font-sans text-[15px] font-semibold text-foreground">{say('Once you are connected')}</h2><Points lines={words.always} /></div>
                  <div className="space-y-2"><h2 className="font-sans text-[15px] font-semibold text-foreground">{say('Only if you choose to share them')}</h2><Points lines={words.chosen} /></div>
                </Fold>
                <Fold title={say('What stays private')}>
                  <Points lines={[...words.excluded, say('They cannot sign in as you, change your personal entries, or use shared information for unrelated purposes.')]} />
                </Fold>
                <Fold title={say('The full agreement')}>
                  <p>{say('The invitation email contains your name and a joining link, not your health entries. Sharing begins only after this therapist accepts and is approved.')}</p>
                  <p>{say('You may cancel an unanswered invitation or withdraw this agreement below. Withdrawal disconnects this therapist and stops their access in Theralink. It does not erase information they have already lawfully retained in their clinical records; ask them about their retention policy.')}</p>
                  <p>{withParts(say('Sharing does not mean your therapist monitors entries continuously, guarantees a response, or provides emergency care through Theralink. Agree response times directly with them. For immediate danger, use emergency services or <link>Get help</link>.'), { link: (words) => <Link to="/get-help" className="text-primary underline">{words}</Link> })}</p>
                  <p>{withParts(say('Your therapist remains responsible for professional confidentiality and clinical care. Inviting a therapist is optional; you can use Theralink without sharing. See our <link>privacy policy</link>.'), { link: (words) => <Link to="/privacy-policy" className="text-primary underline">{words}</Link> })}</p>
                  <p>{say("Your name, the therapist's email and the time will be saved as a record of your choice.")}</p>
                  <p>{say('Consent version {{SHARING_AGREEMENT_VERSION}}', { SHARING_AGREEMENT_VERSION })}</p>
                </Fold>

                <div className="flex items-start gap-3 border-t border-border px-1 pt-5">
                  <Checkbox id="agreement-consent" checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5 h-[22px] w-[22px] shrink-0 border-foreground/45" />
                  <Label htmlFor="agreement-consent" className="cursor-pointer text-[16px] font-normal leading-relaxed">{say('I have read this and want to invite them.')}</Label>
                </div>
                <Button type="submit" className="mt-5 h-12 w-full rounded-full text-[16px]" disabled={busy || !agreed || !validSharingSignature(signature) || !EMAIL_RE.test(email.trim())}>
                  {busy ? say('Sending…') : say('Send invitation')}
                </Button>
              </form>
            )}

            {agreements.error ? (
              <LoadFailed className="mt-8" message={say('Your signed agreements could not be loaded.')} onRetry={() => void agreements.refetch()} />
            ) : !!agreements.data?.length && (
              <div className="mt-8 border-b border-border">
                <Fold title={say('Invitations you have sent')}>
                  <ul className="divide-y divide-border">
                    {agreements.data.map((a) => (
                      <li key={a.id} className="space-y-2 py-4 first:pt-0">
                        <p className="break-all font-semibold text-foreground">{a.therapist_email}</p>
                        <p>{say('Confirmed by {{name}}', { name: a.signed_name })} · {new Date(a.signed_at).toLocaleString(dateLanguage())}{a.revoked_at ? say(' · Withdrawn') : ''}</p>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" className="rounded-full" onClick={() => download(a)}>{say('Download agreement')}</Button>
                          {!a.revoked_at && <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setWithdrawing(a.id)}>{say('Withdraw sharing consent')}</Button>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </Fold>
              </div>
            )}
          </div></div>
          <AlertDialog open={withdrawing !== null} onOpenChange={(open) => { if (!open) setWithdrawing(null); }}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{say('Withdraw sharing consent')}</AlertDialogTitle>
                <AlertDialogDescription>{say('This disconnects them, and they can no longer see anything you shared here.')}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{say('Cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={() => { if (withdrawing) void withdraw(withdrawing); }}>{say('Withdraw sharing consent')}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <UnsavedChangesDialog guard={guard} />
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
