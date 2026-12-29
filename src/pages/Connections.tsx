import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState, useCallback } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Check, X, UserRound, History as HistoryIcon, MessageCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ChatDrawer } from '@/components/communication/ChatDrawer';
import { EmptyState } from '@/components/common/EmptyState';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

interface Therapist {
  id: string;
  nickname: string | null;
  public_display_name: string | null;
  therapist_avatar_url: string | null;
  professional_title: string | null;
  therapist_specialties: string[] | null;
}

interface OutgoingReq {
  id: string;
  therapist_user_id: string;
  status: string;
  message: string | null;
  created_at: string;
  expires_at: string;
  responded_at: string | null;
  therapist?: Therapist;
}

interface IncomingInvite {
  id: string;
  therapist_user_id: string;
  status: string;
  message: string | null;
  created_at: string;
  expires_at: string;
  token: string;
  therapist?: Therapist;
}

interface HistoryRow {
  id: string;
  event: string;
  initiator_role: string;
  therapist_user_id: string;
  created_at: string;
  therapist?: Therapist;
}

const nameOf = (therapist?: Therapist, fallback = 'Therapist') => therapist?.public_display_name || therapist?.nickname || fallback;

/** Connections now live inside My therapist; old links land on its Requests section. */
export default function Connections() {
  usePageMeta(PAGE_META.connections);
  const [params] = useSearchParams();
  const tab = params.get('tab');
  return <Navigate to={`/my-therapist${tab ? `?requests=${encodeURIComponent(tab)}` : ''}#requests`} replace />;
}

/**
 * Requests you've sent, invitations from therapists, past connections and
 * history, shown inside My therapist.
 */
export function ConnectionsPanel() {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState(params.get('requests') || 'pending');
  const [loading, setLoading] = useState(true);
  const [outgoing, setOutgoing] = useState<OutgoingReq[]>([]);
  const [incoming, setIncoming] = useState<IncomingInvite[]>([]);
  const [connected, setConnected] = useState<(Therapist & { therapist_client_id: string })[]>([]);
  const [chatTarget, setChatTarget] = useState<{ therapistClientId: string; name: string } | null>(null);
  const [declined, setDeclined] = useState<(OutgoingReq | IncomingInvite)[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [authLoading, user, navigate]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
    const [{ data: reqs }, { data: invs }, { data: tcs }, { data: hist }] = await Promise.all([
      supabase.from('client_requests').select('*').eq('client_user_id', user.id).order('created_at', { ascending: false }),
      (supabase as any).from('client_invitations').select('*').order('created_at', { ascending: false }),
      supabase.from('therapist_clients').select('id, therapist_user_id').eq('client_user_id', user.id).eq('status', 'active'),
      supabase.from('connection_history').select('*').eq('client_user_id', user.id).order('created_at', { ascending: false }).limit(50),
    ]);

    // Fetch therapist profiles once
    const ids = new Set<string>();
    (reqs || []).forEach((r: any) => ids.add(r.therapist_user_id));
    (invs || []).forEach((r: any) => ids.add(r.therapist_user_id));
    (tcs || []).forEach((r: any) => ids.add(r.therapist_user_id));
    (hist || []).forEach((r: any) => ids.add(r.therapist_user_id));

    let profileMap = new Map<string, Therapist>();
    if (ids.size > 0) {
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, nickname, public_display_name, therapist_avatar_url, professional_title, therapist_specialties')
        .in('id', Array.from(ids));
      (profs || []).forEach((p: any) => profileMap.set(p.id, p));

      // Clients cannot read therapist profile rows directly, so anything the
      // direct select missed is resolved through the scoped display lookup.
      const missing = Array.from(ids).filter((id) => !profileMap.has(id));
      if (missing.length > 0) {
        const { data: displays } = await (supabase as any).rpc('get_therapist_display_for_client', {
          _ids: missing,
        });
        (displays || []).forEach((d: any) =>
          profileMap.set(d.id, {
            id: d.id,
            nickname: d.display_name,
            public_display_name: d.display_name,
            therapist_avatar_url: d.avatar_url,
            professional_title: d.professional_title,
            therapist_specialties: null,
          }),
        );
      }
    }

    const attach = <T extends { therapist_user_id: string }>(rows: T[]): (T & { therapist?: Therapist })[] =>
      rows.map((r) => ({ ...r, therapist: profileMap.get(r.therapist_user_id) }));

    const allReqs = attach((reqs || []) as OutgoingReq[]);
    const allInvs = attach((invs || []) as IncomingInvite[]);

    setOutgoing(allReqs.filter((r) => r.status === 'pending'));
    setIncoming(allInvs.filter((r) => r.status === 'pending'));
    setConnected(
      (tcs || [])
        .map((tc: any) => {
          const t = profileMap.get(tc.therapist_user_id);
          return t ? { ...t, therapist_client_id: tc.id } : null;
        })
        .filter(Boolean) as (Therapist & { therapist_client_id: string })[],
    );
    setDeclined([
      ...allReqs.filter((r) => ['declined', 'cancelled', 'expired'].includes(r.status)),
      ...allInvs.filter((r) => ['declined', 'cancelled', 'expired'].includes(r.status)),
    ]);
    setHistory(attach((hist || []) as HistoryRow[]));
    } catch (err) {
      console.error('Connections load failed', err);
      toast({ title: t('connectionsPage.errorTitle'), description: t('connectionsPage.loadErrorDesc'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [user, t, toast]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
  useEffect(() => { load(); }, [load]);

  const cancelRequest = async (id: string) => {
    setBusy(id);
    const { error } = await supabase
      .from('client_requests')
      .update({ status: 'cancelled', responded_at: new Date().toISOString() })
      .eq('id', id);
    setBusy(null);
    if (error) { toast({ title: t('connectionsPage.couldNotCancel'), variant: 'destructive' }); return; }
    toast({ title: t('connectionsPage.requestCancelled') });
    load();
  };

  const respondInvite = async (inv: IncomingInvite, action: 'accept' | 'decline') => {
    setBusy(inv.id);
    const rpc = action === 'accept' ? 'accept_client_invitation' : 'decline_client_invitation';
    const { data, error } = await (supabase as any).rpc(rpc, { _token: inv.token });
    setBusy(null);
    const result = (data ?? {}) as { ok?: boolean; error?: string };
    if (error || !result.ok) {
      toast({
        title: t('connectionsPage.errorTitle'),
        description: result.error === 'expired'
          ? t('connectionsPage.invitationExpired')
          : result.error === 'email_mismatch'
            ? t('connectionsPage.invitationEmailMismatch')
            : result.error === 'client_limit_reached'
              ? say("This therapist's client list is full right now, so you can't connect yet. They have been told that someone tried; please try again once they have made room.")
              : error?.message || t('connectionsPage.couldNotUpdateInvitation'),
        variant: 'destructive',
      });
      return;
    }
    toast({ title: action === 'accept' ? t('connectionsPage.connected') : t('connectionsPage.invitationDeclined') });
    load();
  };

  const disconnect = async (therapistId: string) => {
    if (!user) return;
    if (!confirm(t('connectionsPage.disconnectConfirm'))) return;
    setBusy(therapistId);
    const { error } = await supabase.from('therapist_clients')
      .update({ status: 'ended' })
      .eq('therapist_user_id', therapistId)
      .eq('client_user_id', user.id);
    if (error) {
      setBusy(null);
      toast({
        title: t('connectionsPage.couldNotDisconnect'),
        description: error.message,
        variant: 'destructive',
      });
      return;
    }
    await supabase.from('connection_history').insert({
      client_user_id: user.id,
      therapist_user_id: therapistId,
      initiator_role: 'client',
      event: 'disconnected',
    });
    setBusy(null);
    toast({ title: t('connectionsPage.disconnectedTitle') });
    load();
  };

  const pendingCount = outgoing.length + incoming.length;

  return (
    <div>
      <div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-4 h-11 rounded-xl p-1 [&>button]:min-w-0 [&>button]:px-1 [&>button]:text-[13px] [&>button]:rounded-lg">
            <TabsTrigger value="pending">
              {t('connectionsPage.pending')} {pendingCount > 0 && <Badge className="ml-1 h-5 px-1.5 text-[11px]" variant="secondary">{pendingCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="connected">{t('connectionsPage.connected')}</TabsTrigger>
            <TabsTrigger value="declined">{t('connectionsPage.declined')}</TabsTrigger>
            <TabsTrigger value="history">{t('connectionsPage.history')}</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-6 mt-6">
            {loading ? (
              <div className="flex justify-center py-12"><BrandLoader className="animate-spin text-muted-foreground" /></div>
            ) : pendingCount === 0 ? (
              <EmptyState
                title={t('connectionsPage.noPendingRequests')}
                body={t('connectionsPage.noPendingRequestsBody')}
                cta={t('connectionsPage.findATherapist')}
                onCta={() => navigate('/therapists')}
              />
            ) : (
              <>
                {incoming.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{t('connectionsPage.invitationsToYou')}</h2>
                    {incoming.map((inv) => (
                      <Card key={inv.id}>
                        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                          <Avatar t={inv.therapist} />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{nameOf(inv.therapist, t('connectionsPage.therapistFallback'))}</p>
                            <p className="text-xs text-muted-foreground">
                              {t('connectionsPage.invitedYou', { date: new Date(inv.created_at).toLocaleDateString(dateLanguage()), expires: new Date(inv.expires_at).toLocaleDateString(dateLanguage()) })}
                            </p>
                            {inv.message && <p className="text-sm mt-1 italic">"{inv.message}"</p>}
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => respondInvite(inv, 'accept')} disabled={busy === inv.id}>
                              <Check className="h-4 w-4 mr-1" /> {t('connectionsPage.accept')}
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => respondInvite(inv, 'decline')} disabled={busy === inv.id}>
                              <X className="h-4 w-4 mr-1" /> {t('connectionsPage.decline')}
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </section>
                )}
                {outgoing.length > 0 && (
                  <section className="space-y-3">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">{t('connectionsPage.requestsYouSent')}</h2>
                    {outgoing.map((req) => (
                      <Card key={req.id}>
                        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                          <Avatar t={req.therapist} />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{nameOf(req.therapist, t('connectionsPage.therapistFallback'))}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {t('connectionsPage.awaitingResponse', { date: new Date(req.created_at).toLocaleDateString(dateLanguage()) })}
                            </p>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => cancelRequest(req.id)} disabled={busy === req.id}>
                            {t('connectionsPage.cancel')}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </section>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="connected" className="space-y-3 mt-6">
            {connected.length === 0 ? (
              <EmptyState title={t('connectionsPage.noConnectedTherapists')} body={t('connectionsPage.noConnectedTherapistsBody')} />
            ) : (
              connected.map((therapist) => (
                <Card key={therapist.id}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <Avatar t={therapist} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{nameOf(therapist, t('connectionsPage.therapistFallback'))}</p>
                      {therapist.professional_title && <p className="text-xs text-muted-foreground">{therapist.professional_title}</p>}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button size="sm" onClick={() => setChatTarget({ therapistClientId: therapist.therapist_client_id, name: nameOf(therapist, t('connectionsPage.therapistFallback')) })}>
                        <MessageCircle className="h-4 w-4 mr-1" /> {t('connectionsPage.message')}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => navigate(`/therapists/${therapist.id}`)}>{t('connectionsPage.view')}</Button>
                      <Button size="sm" variant="outline" onClick={() => disconnect(therapist.id)} disabled={busy === therapist.id}>
                        {t('connectionsPage.disconnect')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="declined" className="space-y-3 mt-6">
            {declined.length === 0 ? (
              <EmptyState title={t('connectionsPage.nothingHere')} body={t('connectionsPage.nothingHereBody')} />
            ) : (
              declined.map((d: any) => (
                <Card key={d.id}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <Avatar t={d.therapist} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{nameOf(d.therapist, t('connectionsPage.therapistFallback'))}</p>
                      <p className="text-xs text-muted-foreground">
                        {d.status === 'declined'
                          ? t('connectionsPage.declinedNoHardFeelings')
                          : d.status === 'cancelled'
                            ? t('connectionsPage.youCancelledRequest')
                            : t('connectionsPage.requestExpired')}
                        {' '}{new Date(d.responded_at || d.created_at).toLocaleDateString(dateLanguage())}
                      </p>
                    </div>
                    {d.status === 'declined' && (
                      <Button size="sm" variant="outline" onClick={() => navigate('/therapists')}>
                        <Search className="h-4 w-4 mr-1" /> {t('connectionsPage.keepLooking')}
                      </Button>
                    )}
                    <Badge variant="secondary" className="capitalize">{d.status}</Badge>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-2 mt-6">
            {history.length === 0 ? (
              <EmptyState title={t('connectionsPage.noActivityYet')} body={t('connectionsPage.noActivityYetBody')} />
            ) : (
              history.map((h) => (
                <Card key={h.id}>
                  <CardContent className="flex items-center gap-3 p-3 text-sm">
                    <HistoryIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="flex-1"><strong>{nameOf(h.therapist, t('connectionsPage.therapistFallback'))}</strong> · <span className="capitalize">{h.event}</span> ({h.initiator_role})</span>
                    <span className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleDateString(dateLanguage())}</span>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      <ChatDrawer
        open={!!chatTarget}
        onOpenChange={(open) => { if (!open) setChatTarget(null); }}
        therapistClientId={chatTarget?.therapistClientId || ''}
        otherPartyName={chatTarget?.name || t('connectionsPage.yourTherapist')}
        viewerRole="client"
      />
    </div>
  );
}

function Avatar({ t }: { t?: Therapist }) {
  return (
    <TherapistPhotoImg
      src={t?.therapist_avatar_url}
      alt=""
      className="w-10 h-10 rounded-full object-cover"
      fallback={<div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
      <UserRound className="w-5 h-5 text-muted-foreground" />
    </div>}
    />
  );
}

