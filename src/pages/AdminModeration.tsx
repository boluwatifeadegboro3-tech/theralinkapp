import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, X, Loader2, Send } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface Listing {
  id: string;
  email: string;
  public_display_name: string | null;
  nickname: string | null;
  public_bio: string | null;
  public_modality: string | null;
  public_region: string | null;
  public_languages: string[] | null;
  public_photo_url: string | null;
  accreditation_body: string | null;
  accreditation_number: string | null;
  discoverable_status: string;
  discoverable_submitted_at: string | null;
}

export default function AdminModeration() {
  const { t } = useTranslation('admin');
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [pending, setPending] = useState<Listing[]>([]);
  const [approved, setApproved] = useState<Listing[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [rejectFor, setRejectFor] = useState<Listing | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [blastOpen, setBlastOpen] = useState(false);
  const [blastEligible, setBlastEligible] = useState<number | null>(null);
  const [blastBusy, setBlastBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' }).then(({ data }) => setIsAdmin(!!data));
  }, [user]);

  const load = async () => {
    const { data } = await supabase.from('profiles')
      .select('id, email, public_display_name, nickname, public_bio, public_modality, public_region, public_languages, public_photo_url, accreditation_body, accreditation_number, discoverable_status, discoverable_submitted_at')
      .eq('discoverable', true)
      .in('discoverable_status', ['pending', 'approved'])
      .order('discoverable_submitted_at', { ascending: false });
    const all = (data || []) as any[];
    setPending(all.filter(r => r.discoverable_status === 'pending'));
    setApproved(all.filter(r => r.discoverable_status === 'approved'));
  };

  useEffect(() => { if (isAdmin) load(); }, [isAdmin]);

  if (loading || isAdmin === null) return <div className="p-8 text-center"><Loader2 className="h-5 w-5 animate-spin inline" /></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  const approve = async (l: Listing) => {
    setBusy(l.id);
    await supabase.from('profiles').update({ discoverable_status: 'approved', discoverable_rejection_reason: null } as any).eq('id', l.id);
    await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'therapist-listing-approved',
        recipientEmail: l.email,
        idempotencyKey: `listing-approved-${l.id}-${Date.now()}`,
        templateData: { therapistName: l.public_display_name || l.nickname || 'there', publicUrl: 'https://theralinkapp.me/find-support' },
      },
    });
    toast({ title: t('moderationPage.toasts.approvedTitle'), description: t('moderationPage.toasts.approvedDesc', { name: l.public_display_name }) });
    setBusy(null);
    load();
  };

  const reject = async () => {
    if (!rejectFor || !rejectReason.trim()) return;
    setBusy(rejectFor.id);
    await supabase.from('profiles').update({ discoverable_status: 'rejected', discoverable_rejection_reason: rejectReason.trim() } as any).eq('id', rejectFor.id);
    await supabase.functions.invoke('send-transactional-email', {
      body: {
        templateName: 'therapist-listing-rejected',
        recipientEmail: rejectFor.email,
        idempotencyKey: `listing-rejected-${rejectFor.id}-${Date.now()}`,
        templateData: { therapistName: rejectFor.public_display_name || rejectFor.nickname || 'there', reason: rejectReason.trim(), editUrl: 'https://theralinkapp.me/profile' },
      },
    });
    toast({ title: t('moderationPage.toasts.rejectedTitle'), description: t('moderationPage.toasts.rejectedDesc') });
    setRejectFor(null);
    setRejectReason('');
    setBusy(null);
    load();
  };

  const remove = async (l: Listing) => {
    setBusy(l.id);
    await supabase.from('profiles').update({ discoverable_status: 'pending' } as any).eq('id', l.id);
    toast({ title: t('moderationPage.toasts.removedTitle') });
    setBusy(null);
    load();
  };

  const openBlast = async () => {
    setBlastOpen(true);
    setBlastEligible(null);
    const { data } = await supabase.functions.invoke('send-discoverability-blast', {
      body: { dry_run: true },
    });
    setBlastEligible((data as any)?.eligible ?? 0);
  };

  const runBlast = async () => {
    setBlastBusy(true);
    const { data, error } = await supabase.functions.invoke('send-discoverability-blast', {
      body: {},
    });
    setBlastBusy(false);
    if (error) {
      toast({ title: t('moderationPage.toasts.sendFailedTitle'), description: t('moderationPage.toasts.sendFailedDesc'), variant: 'destructive' });
      return;
    }
    const queued = (data as any)?.queued ?? 0;
    toast({
      title: t('moderationPage.toasts.emailsQueuedTitle'),
      description: queued === 1
        ? t('moderationPage.toasts.emailsQueuedDescOne', { count: queued })
        : t('moderationPage.toasts.emailsQueuedDescMany', { count: queued }),
    });
    setBlastOpen(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-semibold mb-2">{t('moderationPage.title')}</h1>
      <p className="text-sm text-muted-foreground mb-6"><Badge variant="outline">{t('moderationPage.pendingCount', { count: pending.length })}</Badge> · {t('moderationPage.approvedCount', { count: approved.length })}</p>

      <Card className="mb-8 border-primary/20 bg-primary/5">
        <CardContent className="p-4 flex items-start gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-base">{t('moderationPage.blastTitle')}</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {t('moderationPage.blastDescription')}
            </p>
          </div>
          <Button size="sm" onClick={openBlast}>
            <Send className="h-4 w-4 mr-1.5" /> {t('moderationPage.send')}
          </Button>
        </CardContent>
      </Card>


      <h2 className="text-lg font-semibold mb-3">{t('moderationPage.pending')}</h2>
      <div className="space-y-3 mb-10">
        {pending.length === 0 && <p className="text-sm text-muted-foreground">{t('moderationPage.noPendingListings')}</p>}
        {pending.map(l => (
          <Card key={l.id}>
            <CardContent className="p-4">
              <div className="flex gap-4">
                {l.public_photo_url && <img src={l.public_photo_url} alt="" className="w-16 h-16 rounded-full object-cover" />}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <h3 className="font-semibold">{l.public_display_name || l.nickname}</h3>
                    <span className="text-xs text-muted-foreground">{l.email}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{l.public_modality} · {l.public_region} · {(l.public_languages || []).join(', ')}</p>
                  <p className="text-sm">{l.public_bio}</p>
                  <p className="text-xs"><strong>{t('moderationPage.accreditation')}:</strong> {l.accreditation_body}. {l.accreditation_number}</p>
                  {l.discoverable_submitted_at && <p className="text-[11px] text-muted-foreground">{t('moderationPage.submitted', { date: new Date(l.discoverable_submitted_at).toLocaleString() })}</p>}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button size="sm" onClick={() => approve(l)} disabled={busy === l.id}><CheckCircle2 className="h-4 w-4 mr-1" /> {t('moderationPage.approve')}</Button>
                <Button size="sm" variant="outline" onClick={() => setRejectFor(l)} disabled={busy === l.id}><X className="h-4 w-4 mr-1" /> {t('moderationPage.reject')}</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="text-lg font-semibold mb-3">{t('moderationPage.approvedAndLive')}</h2>
      <div className="space-y-3">
        {approved.length === 0 && <p className="text-sm text-muted-foreground">{t('moderationPage.noApprovedListings')}</p>}
        {approved.map(l => (
          <Card key={l.id}>
            <CardContent className="p-4 flex items-center gap-3">
              {l.public_photo_url && <img src={l.public_photo_url} alt="" className="w-12 h-12 rounded-full object-cover" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium">{l.public_display_name || l.nickname}</p>
                <p className="text-xs text-muted-foreground">{l.public_modality} · {l.public_region}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => remove(l)} disabled={busy === l.id}>{t('moderationPage.removeFromPublicPage')}</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!rejectFor} onOpenChange={(o) => !o && setRejectFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('moderationPage.tellWhy', { name: rejectFor?.public_display_name })}</DialogTitle></DialogHeader>
          <Textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={4} placeholder={t('moderationPage.reasonPlaceholder')} maxLength={500} />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setRejectFor(null)}>{t('moderationPage.cancel')}</Button>
            <Button onClick={reject} disabled={!rejectReason.trim() || busy === rejectFor?.id}>{t('moderationPage.sendAndReject')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={blastOpen} onOpenChange={(o) => !blastBusy && setBlastOpen(o)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('moderationPage.sendEmailsConfirm')}</DialogTitle>
            <DialogDescription>
              {blastEligible === null
                ? t('moderationPage.countingEligible')
                : blastEligible === 1
                  ? t('moderationPage.eligibleDescOne', { count: blastEligible })
                  : t('moderationPage.eligibleDescMany', { count: blastEligible })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setBlastOpen(false)} disabled={blastBusy}>{t('moderationPage.cancel')}</Button>
            <Button onClick={runBlast} disabled={blastBusy || blastEligible === null || blastEligible === 0}>
              {blastBusy ? <><Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> {t('moderationPage.sending')}</> : <><Send className="h-4 w-4 mr-1.5" /> {t('moderationPage.sendTo', { value: blastEligible ?? '…' })}</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
