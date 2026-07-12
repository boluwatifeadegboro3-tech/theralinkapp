import { useEffect, useState } from 'react';
import { Inbox, Check, X, CalendarClock, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';

interface Req {
  id: string;
  requester_name: string;
  requester_email: string;
  context: string | null;
  preferred_times: string | null;
  status: string;
  created_at: string;
}

interface ClientReq {
  id: string;
  therapist_client_id: string;
  proposed_time: string;
  client_note: string | null;
  status: string;
  created_at: string;
  clientName: string;
}

interface ConnectionReq {
  id: string;
  client_user_id: string;
  message: string | null;
  status: string;
  created_at: string;
  clientName: string;
}

export function SessionRequestsCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<Req[]>([]);
  const [clientRequests, setClientRequests] = useState<ClientReq[]>([]);
  const [connReqs, setConnReqs] = useState<ConnectionReq[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [declineFor, setDeclineFor] = useState<Req | null>(null);
  const [declineNote, setDeclineNote] = useState('');

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('public_session_requests')
      .select('id, requester_name, requester_email, context, preferred_times, status, created_at')
      .eq('therapist_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    setRequests((data || []) as Req[]);

    // Connected-client requests
    const { data: tcs } = await (supabase as any)
      .from('therapist_clients')
      .select('id, client_user_id')
      .eq('therapist_id', user.id)
      .eq('status', 'active');
    const tcRows = (tcs || []) as { id: string; client_user_id: string }[];
    if (tcRows.length === 0) { setClientRequests([]); return; }
    const tcIds = tcRows.map(r => r.id);
    const userIds = tcRows.map(r => r.client_user_id);

    const [{ data: reqRows }, { data: profiles }] = await Promise.all([
      (supabase as any).from('session_requests')
        .select('id, therapist_client_id, proposed_time, client_note, status, created_at')
        .in('therapist_client_id', tcIds)
        .order('created_at', { ascending: false })
        .limit(50),
      (supabase as any).from('profiles')
        .select('id, nickname, public_display_name')
        .in('id', userIds),
    ]);

    const nameByUser = new Map(
      ((profiles || []) as any[]).map(p => [p.id, p.public_display_name || p.nickname || 'Client'])
    );
    const userByTc = new Map(tcRows.map(r => [r.id, r.client_user_id]));
    const enriched: ClientReq[] = ((reqRows || []) as any[]).map(r => ({
      ...r,
      clientName: nameByUser.get(userByTc.get(r.therapist_client_id) || '') || 'Client',
    }));
    setClientRequests(enriched);

    // Incoming connection requests from clients (client -> therapist)
    const { data: crRows } = await supabase.from('client_requests')
      .select('id, client_user_id, message, status, created_at')
      .eq('therapist_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    const crClientIds = ((crRows || []) as any[]).map(r => r.client_user_id);
    let crNames = new Map<string, string>();
    if (crClientIds.length > 0) {
      const { data: crProfs } = await supabase.from('profiles')
        .select('id, nickname, public_display_name').in('id', crClientIds);
      (crProfs || []).forEach((p: any) => crNames.set(p.id, p.public_display_name || p.nickname || 'Client'));
    }
    setConnReqs(((crRows || []) as any[]).map(r => ({
      ...r, clientName: crNames.get(r.client_user_id) || 'Client',
    })));
  };
  useEffect(() => { load(); }, [user]);

  const respondConnection = async (req: ConnectionReq, action: 'accepted' | 'declined') => {
    setBusy(req.id);
    const { error } = await supabase.from('client_requests')
      .update({ status: action, responded_at: new Date().toISOString() })
      .eq('id', req.id);
    setBusy(null);
    if (error) { toast({ title: 'Error', description: 'Could not update request.', variant: 'destructive' }); return; }
    toast({
      title: action === 'accepted' ? 'Connection accepted' : 'Request declined',
      description: 'The client has been notified.',
    });
    load();
  };

  const respond = async (req: Req, action: 'accept' | 'decline', note?: string) => {
    setBusy(req.id);
    const { error } = await supabase.functions.invoke('respond-session-request', {
      body: { requestId: req.id, action, note: note || undefined },
    });
    setBusy(null);
    if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
    toast({ title: action === 'accept' ? 'Accepted' : 'Declined', description: action === 'accept' ? 'Connection link sent to client.' : 'Polite note sent to client.' });
    setDeclineFor(null); setDeclineNote('');
    load();
  };

  const respondClient = async (req: ClientReq, action: 'confirmed' | 'declined') => {
    setBusy(req.id);
    const { error } = await (supabase as any)
      .from('session_requests')
      .update({ status: action })
      .eq('id', req.id);
    setBusy(null);
    if (error) { toast({ title: 'Error', description: 'Could not update request.', variant: 'destructive' }); return; }
    toast({
      title: action === 'confirmed' ? 'Session confirmed' : 'Request declined',
      description: 'The client has been notified.',
    });
    load();
  };

  const open = requests.filter(r => r.status === 'new');
  const past = requests.filter(r => r.status !== 'new');
  const openClient = clientRequests.filter(r => r.status === 'pending');
  const pastClient = clientRequests.filter(r => r.status !== 'pending');
  const openConn = connReqs.filter(r => r.status === 'pending');
  const pastConn = connReqs.filter(r => r.status !== 'pending');
  const totalOpen = open.length + openClient.length + openConn.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Inbox className="h-5 w-5 text-primary" /> Requests
          {totalOpen > 0 && <Badge>{totalOpen} new</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {totalOpen === 0 && past.length === 0 && pastClient.length === 0 && pastConn.length === 0 && (
          <p className="text-sm text-muted-foreground">No requests yet. Connection and session requests, sent or received, will appear here.</p>
        )}

        {/* Connection requests from clients */}
        {openConn.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">New connection requests</p>
            {openConn.map(r => (
              <div key={r.id} className="p-3 rounded-lg border space-y-2">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-medium flex items-center gap-1.5"><UserPlus className="h-4 w-4 text-primary" />{r.clientName}</p>
                    <p className="text-xs text-muted-foreground">Wants to connect · {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <Badge variant="outline">New</Badge>
                </div>
                {r.message && <p className="text-sm italic">"{r.message}"</p>}
                <div className="flex gap-2 pt-1">
                  <Button size="sm" onClick={() => respondConnection(r, 'accepted')} disabled={busy === r.id}>
                    <Check className="h-4 w-4 mr-1" /> Accept
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => respondConnection(r, 'declined')} disabled={busy === r.id}>
                    <X className="h-4 w-4 mr-1" /> Decline
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}


        {/* Connected-client requests */}
        {openClient.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">From your clients</p>
            {openClient.map(r => (
              <div key={r.id} className="p-3 rounded-lg border space-y-2">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-medium">{r.clientName}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarClock className="h-3 w-3" />
                      {new Date(r.proposed_time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <Badge variant="outline">Pending</Badge>
                </div>
                {r.client_note && <p className="text-sm">{r.client_note}</p>}
                <div className="flex gap-2 pt-1">
                  <Button size="sm" onClick={() => respondClient(r, 'confirmed')} disabled={busy === r.id}><Check className="h-4 w-4 mr-1" /> Confirm</Button>
                  <Button size="sm" variant="outline" onClick={() => respondClient(r, 'declined')} disabled={busy === r.id}><X className="h-4 w-4 mr-1" /> Decline</Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Public requests */}
        {open.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">From the public page</p>
            {open.map(r => (
              <div key={r.id} className="p-3 rounded-lg border space-y-2">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <div>
                    <p className="font-medium">{r.requester_name}</p>
                    <p className="text-xs text-muted-foreground">{r.requester_email} · {new Date(r.created_at).toLocaleDateString()}</p>
                  </div>
                  <Badge variant="outline">New</Badge>
                </div>
                {r.context && <p className="text-sm">{r.context}</p>}
                {r.preferred_times && <p className="text-xs text-muted-foreground"><strong>Preferred:</strong> {r.preferred_times}</p>}
                <div className="flex gap-2 pt-1">
                  <Button size="sm" onClick={() => respond(r, 'accept')} disabled={busy === r.id}><Check className="h-4 w-4 mr-1" /> Accept</Button>
                  <Button size="sm" variant="outline" onClick={() => setDeclineFor(r)} disabled={busy === r.id}><X className="h-4 w-4 mr-1" /> Decline</Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {(past.length > 0 || pastClient.length > 0) && (
          <details className="pt-2">
            <summary className="text-xs text-muted-foreground cursor-pointer">Past requests ({past.length + pastClient.length})</summary>
            <div className="space-y-2 mt-2">
              {pastClient.map(r => (
                <div key={r.id} className="p-2 rounded border text-xs flex items-center justify-between">
                  <span>{r.clientName}. {new Date(r.proposed_time).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  <Badge variant={r.status === 'confirmed' ? 'default' : 'secondary'}>{r.status}</Badge>
                </div>
              ))}
              {past.map(r => (
                <div key={r.id} className="p-2 rounded border text-xs flex items-center justify-between">
                  <span>{r.requester_name}. {r.requester_email}</span>
                  <Badge variant={r.status === 'accepted' ? 'default' : 'secondary'}>{r.status}</Badge>
                </div>
              ))}
            </div>
          </details>
        )}
      </CardContent>

      <Dialog open={!!declineFor} onOpenChange={o => !o && setDeclineFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Decline politely</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">A standard polite note will be sent. You can add a personal line if you like.</p>
          <Textarea value={declineNote} onChange={e => setDeclineNote(e.target.value)} rows={3} placeholder="(optional)" maxLength={500} />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setDeclineFor(null)}>Cancel</Button>
            <Button onClick={() => declineFor && respond(declineFor, 'decline', declineNote)}>Send decline</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
