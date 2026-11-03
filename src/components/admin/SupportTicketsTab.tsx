import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LifeBuoy, Send } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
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

const STATUSES = ['open', 'in_progress', 'resolved'] as const;

function statusTone(status: TicketRow['status']) {
  if (status === 'resolved') return 'secondary';
  if (status === 'in_progress') return 'default';
  return 'outline';
}

interface SupportTicketsTabProps {
  profiles: Pick<Profile, 'id' | 'email' | 'nickname'>[];
  /** Ticket id to auto-expand, e.g. from a support-ticket notification's deep link. */
  focusTicketId?: string | null;
}

/**
 * Real support-ticket queue — previously only a one-shot user_feedback row
 * with no reply path and no in-app ticket form existed (Contact.tsx was a
 * bare mailto:). Admins see every ticket here, can reply, and change status.
 */
export function SupportTicketsTab({ profiles, focusTicketId }: SupportTicketsTabProps) {
  const { t } = useTranslation('admin');
  const { user } = useAuth();
  const { toast } = useToast();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const loadTickets = async () => {
    setLoading(true);
    const { data, error } = await (supabase as any)
      .from('support_tickets')
      .select('id, user_id, subject, category, status, updated_at')
      .order('updated_at', { ascending: false });
    if (error) {
      toast({ title: t('supportTicketsTab.loadFailed', 'Could not load tickets'), description: error.message, variant: 'destructive' });
    }
    setTickets((data as TicketRow[]) || []);
    setLoading(false);
  };

  const loadThread = async (ticketId: string) => {
    setThreadLoading(true);
    const { data, error } = await (supabase as any)
      .from('support_ticket_messages')
      .select('id, sender_role, body, created_at')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });
    if (error) {
      toast({ title: t('supportTicketsTab.loadFailed', 'Could not load ticket'), description: error.message, variant: 'destructive' });
    }
    setMessages((data as MessageRow[]) || []);
    setThreadLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (focusTicketId && tickets.some((tk) => tk.id === focusTicketId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to tickets arriving asynchronously from loadTickets, not a simple render-derivable value
      setExpandedId(focusTicketId);
      loadThread(focusTicketId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTicketId, tickets]);

  const userLabel = (userId: string) => {
    const p = profiles.find((pr) => pr.id === userId);
    return p?.nickname || p?.email || t('supportTicketsTab.unknownUser');
  };

  const handleExpand = (ticketId: string) => {
    if (expandedId === ticketId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(ticketId);
    loadThread(ticketId);
  };

  const handleStatusChange = async (ticket: TicketRow, status: TicketRow['status']) => {
    const { error } = await (supabase as any).from('support_tickets').update({ status }).eq('id', ticket.id);
    if (error) {
      toast({ title: t('supportTicketsTab.updateFailed', 'Could not update status'), description: error.message, variant: 'destructive' });
      return;
    }
    loadTickets();
  };

  const handleReply = async (ticketId: string) => {
    if (!user || !reply.trim()) return;
    setSending(true);
    try {
      const { error } = await (supabase as any)
        .from('support_ticket_messages')
        .insert({ ticket_id: ticketId, sender_id: user.id, sender_role: 'admin', body: reply.trim() });
      if (error) {
        toast({ title: t('supportTicketsTab.replyFailed', 'Could not send reply'), description: error.message, variant: 'destructive' });
        return;
      }
      setReply('');
      loadThread(ticketId);
      loadTickets();
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2 mb-2">
          <LifeBuoy className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">{t('supportTicketsTab.title')}</h3>
        </div>
        {loading ? (
          <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : tickets.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">{t('supportTicketsTab.none')}</p>
        ) : (
          <div className="space-y-2">
            {tickets.map((tk) => (
              <div key={tk.id} className="border rounded-lg">
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={expandedId === tk.id}
                  aria-label={tk.subject}
                  className="p-3 flex items-center justify-between gap-3 cursor-pointer"
                  onClick={() => handleExpand(tk.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleExpand(tk.id);
                    }
                  }}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{tk.subject}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {userLabel(tk.user_id)} · {t(`supportTicketsTab.category.${tk.category}`)} · {format(new Date(tk.updated_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Select value={tk.status} onValueChange={(v) => handleStatusChange(tk, v as TicketRow['status'])}>
                      <SelectTrigger className="h-7 w-32 text-xs" onClick={(e) => e.stopPropagation()}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>{t(`supportTicketsTab.status.${s}`)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Badge variant={statusTone(tk.status)}>{t(`supportTicketsTab.status.${tk.status}`)}</Badge>
                  </div>
                </div>
                {expandedId === tk.id && (
                  <div className="border-t p-3 space-y-3 bg-muted/30">
                    {threadLoading ? (
                      <Skeleton className="h-20 w-full" />
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {messages.map((m) => (
                          <div
                            key={m.id}
                            className={`rounded-lg p-2.5 max-w-[85%] ${
                              m.sender_role === 'admin' ? 'bg-primary/10 ml-auto' : 'bg-card mr-auto border'
                            }`}
                          >
                            <p className="text-[11px] text-muted-foreground mb-1">
                              {m.sender_role === 'admin' ? t('supportTicketsTab.supportTeam') : userLabel(tk.user_id)} ·{' '}
                              {format(new Date(m.created_at), 'MMM d, h:mm a')}
                            </p>
                            <p className="text-sm text-foreground whitespace-pre-wrap">{m.body}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Textarea
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder={t('supportTicketsTab.replyPlaceholder')}
                        rows={2}
                        className="text-sm"
                      />
                      <Button size="sm" className="shrink-0 gap-1.5 self-end" onClick={() => handleReply(tk.id)} disabled={sending || !reply.trim()}>
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
