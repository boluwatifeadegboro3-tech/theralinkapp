import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { LifeBuoy, Plus, Send } from 'lucide-react';
import { useBackOverride } from '@/lib/backOverride';
import { PageHeader } from '@/components/layout/PageHeader';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { LoadFailed } from '@/components/common/LoadFailed';

interface TicketRow {
  id: string;
  subject: string;
  category: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: string;
  updated_at: string;
}

interface MessageRow {
  id: string;
  sender_role: 'user' | 'admin';
  body: string;
  created_at: string;
}

const CATEGORIES = ['bug', 'billing', 'account', 'therapist', 'other'] as const;

function statusTone(status: TicketRow['status']) {
  if (status === 'resolved') return 'secondary';
  if (status === 'in_progress') return 'default';
  return 'outline';
}

export default function SupportTickets() {
  const { t } = useTranslation('common');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketId = searchParams.get('ticket');

  usePageMeta({ title: `${t('supportTickets.title')} | Theralink`, description: t('supportTickets.description') });

  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [threadFailed, setThreadFailed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('other');
  const [firstMessage, setFirstMessage] = useState('');
  const [creating, setCreating] = useState(false);

  const [ticket, setTicket] = useState<TicketRow | null>(null);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  const loadTickets = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await (supabase as any)
      .from('support_tickets')
      .select('id, subject, category, status, created_at, updated_at')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    setLoadFailed(!!error);
    if (!error) setTickets((data as TicketRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadThread = async () => {
    if (!user || !ticketId) return;
    setThreadLoading(true);
    const [{ data: t, error: ticketError }, { data: msgs, error: msgsError }] = await Promise.all([
      (supabase as any).from('support_tickets').select('id, subject, category, status, created_at, updated_at').eq('id', ticketId).maybeSingle(),
      (supabase as any).from('support_ticket_messages').select('id, sender_role, body, created_at').eq('ticket_id', ticketId).order('created_at', { ascending: true }),
    ]);
    setThreadFailed(!!ticketError || !!msgsError || !t);
    setTicket((t as TicketRow) || null);
    if (!msgsError) setMessages((msgs as MessageRow[]) || []);
    setThreadLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    if (ticketId) loadThread();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticketId, user]);

  const handleCreate = async () => {
    if (!user || !subject.trim() || !firstMessage.trim()) return;
    setCreating(true);
    try {
      const { data: newTicket, error } = await (supabase as any)
        .from('support_tickets')
        .insert({ user_id: user.id, subject: subject.trim(), category })
        .select('id')
        .single();
      if (error) throw error;
      const { error: msgError } = await (supabase as any)
        .from('support_ticket_messages')
        .insert({ ticket_id: newTicket.id, sender_id: user.id, sender_role: 'user', body: firstMessage.trim() });
      if (msgError) throw msgError;
      setSubject('');
      setFirstMessage('');
      setCategory('other');
      setCreateOpen(false);
      setSearchParams({ ticket: newTicket.id });
      toast({ title: t('supportTickets.createdTitle') });
    } catch {
      toast({ title: t('supportTickets.createError'), variant: 'destructive' });
    } finally {
      setCreating(false);
    }
  };

  const handleReply = async () => {
    if (!user || !ticketId || !reply.trim()) return;
    setSending(true);
    try {
      const { error } = await (supabase as any)
        .from('support_ticket_messages')
        .insert({ ticket_id: ticketId, sender_id: user.id, sender_role: 'user', body: reply.trim() });
      if (error) throw error;
      setReply('');
      loadThread();
    } catch {
      toast({ title: t('supportTickets.sendError'), variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  // Inside one ticket, Back steps out to the list first.
  useBackOverride(ticketId ? () => setSearchParams({}) : null);

  if (authLoading) return null;

  if (ticketId) {
    return (
      <div className="min-h-dvh flex flex-col pb-28 md:pb-0">
        <DesktopShell><PageHeader title={t('supportTickets.title')} />
          <main className="w-full px-4 py-6 max-w-2xl mx-auto space-y-4">
            {!threadLoading && threadFailed ? (
              <LoadFailed onRetry={() => { void loadThread(); }} />
            ) : threadLoading || !ticket ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h1 className="text-lg font-semibold text-foreground">{ticket.subject}</h1>
                  <Badge variant={statusTone(ticket.status)}>{t(`supportTickets.status.${ticket.status}`)}</Badge>
                </div>
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-xl p-3 max-w-[85%] ${
                        m.sender_role === 'admin' ? 'bg-muted mr-auto' : 'bg-primary/10 ml-auto'
                      }`}
                    >
                      <p className="text-xs text-muted-foreground mb-1">
                        {m.sender_role === 'admin' ? t('supportTickets.supportTeam') : t('supportTickets.you')} ·{' '}
                        {format(new Date(m.created_at), 'MMM d, h:mm a')}
                      </p>
                      <p className="text-sm text-foreground whitespace-pre-wrap">{m.body}</p>
                    </div>
                  ))}
                </div>
                {ticket.status !== 'resolved' && (
                  <div className="space-y-2">
                    <Textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder={t('supportTickets.replyPlaceholder')}
                      rows={3}
                    />
                    <Button onClick={handleReply} disabled={sending || !reply.trim()} className="gap-1.5">
                      <Send className="h-4 w-4" /> {sending ? t('supportTickets.sending') : t('supportTickets.send')}
                    </Button>
                  </div>
                )}
              </>
            )}
          </main>
        </DesktopShell>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col pb-28 md:pb-0">
      <DesktopShell><PageHeader title={t('supportTickets.title')} />
        <main className="w-full px-4 py-6 max-w-2xl mx-auto space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
                <LifeBuoy className="h-5 w-5 text-primary" /> {t('supportTickets.title')}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">{t('supportTickets.description')}</p>
            </div>
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="shrink-0 gap-1.5">
                  <Plus className="h-4 w-4" /> {t('supportTickets.newTicket')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('supportTickets.newTicket')}</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="ticket-subject">{t('supportTickets.subjectLabel')}</Label>
                    <Input id="ticket-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ticket-category">{t('supportTickets.categoryLabel')}</Label>
                    <Select value={category} onValueChange={(v) => setCategory(v as typeof CATEGORIES[number])}>
                      <SelectTrigger id="ticket-category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{t(`supportTickets.category.${c}`)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ticket-message">{t('supportTickets.messageLabel')}</Label>
                    <Textarea id="ticket-message" value={firstMessage} onChange={(e) => setFirstMessage(e.target.value)} rows={4} />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreate} disabled={creating || !subject.trim() || !firstMessage.trim()}>
                    {creating ? t('supportTickets.creating') : t('supportTickets.create')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {loading ? (
            <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
          ) : loadFailed ? (
            <LoadFailed onRetry={() => { void loadTickets(); }} />
          ) : tickets.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                {t('supportTickets.empty')}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {tickets.map((tk) => (
                <Card
                  key={tk.id}
                  className="cursor-pointer hover:border-primary/40 transition-colors"
                  onClick={() => setSearchParams({ ticket: tk.id })}
                >
                  <CardContent className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{tk.subject}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {t(`supportTickets.category.${tk.category}`)} · {format(new Date(tk.updated_at), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <Badge variant={statusTone(tk.status)} className="shrink-0">{t(`supportTickets.status.${tk.status}`)}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
