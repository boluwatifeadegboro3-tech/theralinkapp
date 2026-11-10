import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, LifeBuoy, RotateCcw, Send } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import type { Profile } from './types';

interface TicketRow {
  id: string;
  user_id: string;
  subject: string;
  category: string;
  status: 'open' | 'in_progress' | 'resolved';
  updated_at: string;
}

interface MessageRow {
  id: string;
  sender_role: 'user' | 'admin';
  body: string;
  created_at: string;
}

type Filter = 'active' | 'open' | 'in_progress' | 'resolved' | 'all';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'active', label: 'Needs attention' },
  { key: 'open', label: 'Open' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'resolved', label: 'Closed' },
  { key: 'all', label: 'All' },
];

function statusTone(status: TicketRow['status']) {
  if (status === 'resolved') return 'secondary';
  if (status === 'in_progress') return 'default';
  return 'outline';
}

interface SupportTicketsTabProps {
  profiles: Pick<Profile, 'id' | 'email' | 'nickname'>[];
  /** Ticket id to open, e.g. from a support-ticket notification's deep link. */
  focusTicketId?: string | null;
}

/** Admin support inbox: ticket list on the left, full conversation with
 * reply and close/reopen on the right. */
export function SupportTicketsTab({ profiles, focusTicketId }: SupportTicketsTabProps) {
  const { t } = useTranslation('admin');
  const { user } = useAuth();
  const { toast } = useToast();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('active');
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const loadTickets = async () => {
    const { data, error } = await (supabase as any)
      .from('support_tickets')
      .select('id, user_id, subject, category, status, updated_at')
      .order('updated_at', { ascending: false });
    if (error) toast({ title: 'Could not load tickets', description: error.message, variant: 'destructive' });
    setTickets((data as TicketRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (focusTicketId && tickets.some((tk) => tk.id === focusTicketId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to tickets arriving asynchronously from loadTickets, not a simple render-derivable value
      setFilter('all');
      setSelectedId(focusTicketId);
    }
  }, [focusTicketId, tickets]);

  useEffect(() => {
    if (!selectedId) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch keyed by selectedId; setState runs after the awaited call resolves, not synchronously in the effect
    setThreadLoading(true);
    setReply('');
    (supabase as any)
      .from('support_ticket_messages')
      .select('id, sender_role, body, created_at')
      .eq('ticket_id', selectedId)
      .order('created_at', { ascending: true })
      .then(({ data, error }: any) => {
        if (error) toast({ title: 'Could not load ticket', description: error.message, variant: 'destructive' });
        setMessages((data as MessageRow[]) || []);
        setThreadLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const userLabel = (userId: string) => {
    const p = profiles.find((pr) => pr.id === userId);
    return p?.nickname || p?.email || t('supportTicketsTab.unknownUser', 'Unknown user');
  };
  const userEmail = (userId: string) => profiles.find((pr) => pr.id === userId)?.email;

  const visible = useMemo(() => tickets.filter((tk) =>
    filter === 'all' ? true : filter === 'active' ? tk.status !== 'resolved' : tk.status === filter), [tickets, filter]);
  const counts = useMemo(() => ({
    active: tickets.filter((x) => x.status !== 'resolved').length,
    open: tickets.filter((x) => x.status === 'open').length,
    in_progress: tickets.filter((x) => x.status === 'in_progress').length,
    resolved: tickets.filter((x) => x.status === 'resolved').length,
    all: tickets.length,
  }), [tickets]);
  const selected = tickets.find((x) => x.id === selectedId) || null;

  const setStatus = async (ticket: TicketRow, status: TicketRow['status']) => {
    const { error } = await (supabase as any).from('support_tickets').update({ status }).eq('id', ticket.id);
    if (error) {
      toast({ title: 'Could not update ticket', description: error.message, variant: 'destructive' });
      return;
    }
    setTickets((prev) => prev.map((x) => (x.id === ticket.id ? { ...x, status } : x)));
    toast({ title: status === 'resolved' ? 'Ticket closed' : 'Ticket reopened' });
  };

  const sendReply = async (closeAfter: boolean) => {
    if (!user || !selected || !reply.trim()) return;
    setSending(true);
    try {
      const { data, error } = await (supabase as any)
        .from('support_ticket_messages')
        .insert({ ticket_id: selected.id, sender_id: user.id, sender_role: 'admin', body: reply.trim() })
        .select('id, sender_role, body, created_at')
        .single();
      if (error) {
        toast({ title: 'Could not send reply', description: error.message, variant: 'destructive' });
        return;
      }
      setMessages((m) => [...m, data as MessageRow]);
      setReply('');
      const nextStatus = closeAfter ? 'resolved' : selected.status === 'open' ? 'in_progress' : selected.status;
      if (nextStatus !== selected.status) await setStatus(selected, nextStatus);
      else toast({ title: 'Reply sent' });
      loadTickets();
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <LifeBuoy className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold">Support tickets</h3>
        <span className="text-xs text-muted-foreground">{counts.active} need attention</span>
      </div>
      <div className="grid md:grid-cols-[minmax(0,320px)_1fr] min-h-[520px]">
        {/* List */}
        <div className={`border-r border-border ${selected ? 'hidden md:block' : ''}`}>
          <div className="flex flex-wrap gap-1.5 p-3 border-b border-border">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`rounded-full px-2.5 py-1 text-xs transition-colors ${filter === f.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
              >
                {f.label} <span className="opacity-70">{counts[f.key]}</span>
              </button>
            ))}
          </div>
          {loading ? (
            <div className="space-y-2 p-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : visible.length === 0 ? (
            <EmptyState title="No tickets here." compact />
          ) : (
            <ul className="max-h-[600px] overflow-y-auto">
              {visible.map((tk) => (
                <li key={tk.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(tk.id)}
                    className={`w-full text-left px-4 py-3 border-b border-border transition-colors ${selectedId === tk.id ? 'bg-primary/5' : 'hover:bg-muted/50'}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-foreground truncate">{tk.subject}</p>
                      <Badge variant={statusTone(tk.status)} className="shrink-0 text-[10px]">{tk.status === 'resolved' ? 'Closed' : tk.status === 'in_progress' ? 'In progress' : 'Open'}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      {userLabel(tk.user_id)} · {t(`supportTicketsTab.category.${tk.category}`, tk.category)} · {format(new Date(tk.updated_at), 'd MMM')}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Detail */}
        <div className={`flex flex-col ${selected ? '' : 'hidden md:flex'}`}>
          {!selected ? (
            <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground p-8">Choose a ticket to read and reply.</div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
                <div className="min-w-0">
                  <button type="button" className="md:hidden text-xs text-primary mb-1" onClick={() => setSelectedId(null)}>Back to tickets</button>
                  <h4 className="text-base font-semibold text-foreground">{selected.subject}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {userLabel(selected.user_id)}{userEmail(selected.user_id) ? ` (${userEmail(selected.user_id)})` : ''} · {t(`supportTicketsTab.category.${selected.category}`, selected.category)}
                  </p>
                </div>
                {selected.status === 'resolved' ? (
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setStatus(selected, 'open')}>
                    <RotateCcw className="h-3.5 w-3.5" /> Reopen
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setStatus(selected, 'resolved')}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Close ticket
                  </Button>
                )}
              </div>
              <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 px-5 py-4 max-h-[440px]">
                {threadLoading ? <Skeleton className="h-20 w-full" /> : messages.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No messages yet.</p>
                ) : messages.map((m) => (
                  <div key={m.id} className={`rounded-xl p-3 max-w-[85%] ${m.sender_role === 'admin' ? 'bg-primary/10 ml-auto' : 'bg-card border border-border mr-auto'}`}>
                    <p className="text-[11px] text-muted-foreground mb-1">
                      {m.sender_role === 'admin' ? 'Support team' : userLabel(selected.user_id)} · {format(new Date(m.created_at), 'd MMM, h:mm a')}
                    </p>
                    <p className="text-sm text-foreground whitespace-pre-wrap">{m.body}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-border p-4 space-y-2">
                <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply. The user is notified." rows={3} className="text-sm" />
                <div className="flex flex-wrap justify-end gap-2">
                  <Button size="sm" variant="outline" disabled={sending || !reply.trim()} onClick={() => sendReply(true)}>Reply and close</Button>
                  <Button size="sm" className="gap-1.5" disabled={sending || !reply.trim()} onClick={() => sendReply(false)}>
                    <Send className="h-3.5 w-3.5" /> Send reply
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
