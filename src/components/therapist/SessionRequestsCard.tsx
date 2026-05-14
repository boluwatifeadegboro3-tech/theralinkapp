import { useEffect, useState } from 'react';
import { Inbox, Check, X } from 'lucide-react';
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

export function SessionRequestsCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [requests, setRequests] = useState<Req[]>([]);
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
  };
  useEffect(() => { load(); }, [user]);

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

  const open = requests.filter(r => r.status === 'new');
  const past = requests.filter(r => r.status !== 'new');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Inbox className="h-5 w-5 text-primary" /> Session requests
          {open.length > 0 && <Badge>{open.length} new</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {open.length === 0 && past.length === 0 && (
          <p className="text-sm text-muted-foreground">No requests yet. New clients who find you on the public page will appear here.</p>
        )}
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
        {past.length > 0 && (
          <details className="pt-2">
            <summary className="text-xs text-muted-foreground cursor-pointer">Past requests ({past.length})</summary>
            <div className="space-y-2 mt-2">
              {past.map(r => (
                <div key={r.id} className="p-2 rounded border text-xs flex items-center justify-between">
                  <span>{r.requester_name} — {r.requester_email}</span>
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
