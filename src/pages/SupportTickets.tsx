import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from '@/hooks/use-toast';
import { ChevronRight } from 'lucide-react';
import { useSay } from '@/i18n/plain';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useBackOverride } from '@/lib/backOverride';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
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

const INTRO = 'Something not working, or a question about your account? Write to us and our reply will show here.';
const CATEGORIES = ['bug', 'billing', 'account', 'therapist', 'other'] as const;

function statusTone(status: TicketRow['status']) {
  if (status === 'resolved') return 'secondary';
  if (status === 'in_progress') return 'default';
  return 'outline';
}

export default function SupportTickets() {
  const { t } = useTranslation('common');
  const say = useSay();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const ticketId = searchParams.get('ticket');

  usePageMeta({ title: `${say('Messages to support')} | Theralink`, description: say(INTRO) });

  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [threadFailed, setThreadFailed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<typeof CATEGORIES[number]>('other');
  const [firstMessage, setFirstMessage] = useState('');
  const [creating, setCreating] = useState(false);
  // Kept when the words could not be sent, so trying again does not open a second, empty one.
  const started = useRef<{ id: string; about: string } | null>(null);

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
      const about = `${category}:${subject.trim()}`;
      if (started.current?.about !== about) {
        const { data: newTicket, error } = await (supabase as any)
          .from('support_tickets')
          .insert({ user_id: user.id, subject: subject.trim(), category })
          .select('id')
          .single();
        if (error) throw error;
        started.current = { id: newTicket.id, about };
      }
      const id = started.current!.id;
      const { error: msgError } = await (supabase as any)
        .from('support_ticket_messages')
        .insert({ ticket_id: id, sender_id: user.id, sender_role: 'user', body: firstMessage.trim() });
      if (msgError) throw msgError;
      setSubject('');
      setFirstMessage('');
      setCategory('other');
      setCreateOpen(false);
      started.current = null;
      setSearchParams({ ticket: id });
      toast({ title: say('Sent') });
    } catch {
      toast({ title: say('Nothing was sent. Please try again.'), variant: 'destructive' });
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
        <DesktopShell>
          <main>
          <div className="px-5 py-4"><div className="mx-auto max-w-2xl">
            <SmartBackButton fallback="/contact" label="" ariaLabel={t('actions.back')} size="icon" className="-ms-3 h-11 w-11 rounded-full" iconClassName="h-5 w-5 rtl:rotate-180" />
            {!threadLoading && threadFailed ? (
              <LoadFailed onRetry={() => { void loadThread(); }} />
            ) : threadLoading || !ticket ? (
              <Skeleton className="mt-4 h-40 w-full" />
            ) : (
              <>
                <h1 className="mt-3 break-words font-display text-[28px] leading-tight text-foreground">{ticket.subject}</h1>
                <Badge variant={statusTone(ticket.status)} className="mt-3">{t(`supportTickets.status.${ticket.status}`)}</Badge>
                <div className="mt-6 space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`w-fit max-w-[88%] rounded-3xl px-4 py-3 ${
                        m.sender_role === 'admin' ? 'me-auto border border-border bg-card' : 'ms-auto bg-primary/10'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-base leading-relaxed text-foreground">{m.body}</p>
                      <p className="mt-1.5 text-[13px] text-muted-foreground">
                        {m.sender_role === 'admin' ? t('supportTickets.supportTeam') : t('supportTickets.you')} ·{' '}
                        {format(new Date(m.created_at), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  ))}
                </div>
                {ticket.status !== 'resolved' && (
                  <div className="mt-6 space-y-3">
                    <Textarea
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder={t('supportTickets.replyPlaceholder')}
                      aria-label={t('supportTickets.replyPlaceholder')}
                      rows={3}
                    />
                    <Button onClick={handleReply} disabled={sending || !reply.trim()} className="h-12 rounded-full px-7 text-base">
                      {sending ? t('supportTickets.sending') : t('supportTickets.send')}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div></div>
          </main>
        </DesktopShell>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col pb-28 md:pb-0">
      <DesktopShell>
        <main>
          <div className="px-5 py-4"><div className="mx-auto max-w-2xl">
          <SmartBackButton fallback="/contact" label="" ariaLabel={t('actions.back')} size="icon" className="-ms-3 h-11 w-11 rounded-full" iconClassName="h-5 w-5 rtl:rotate-180" />
          <h1 className="mt-3 font-display text-[30px] leading-tight text-foreground">{say('Messages to support')}</h1>
          <p className="mt-2 text-base leading-relaxed text-muted-foreground">{say(INTRO)}</p>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="mt-6 h-14 w-full rounded-full text-base font-semibold">{say('Write to us')}</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{say('Write to us')}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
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
                  <Label htmlFor="ticket-subject">{t('supportTickets.subjectLabel')}</Label>
                  <Input id="ticket-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ticket-message">{t('supportTickets.messageLabel')}</Label>
                  <Textarea id="ticket-message" value={firstMessage} onChange={(e) => setFirstMessage(e.target.value)} rows={5} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleCreate} disabled={creating || !subject.trim() || !firstMessage.trim()} className="h-12 w-full rounded-full text-base">
                  {creating ? t('supportTickets.sending') : t('supportTickets.send')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className="mt-8">
            {loading ? (
              <div className="space-y-2">{[1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
            ) : loadFailed ? (
              <LoadFailed onRetry={() => { void loadTickets(); }} />
            ) : tickets.length === 0 ? (
              <p className="text-center text-[15px] text-muted-foreground">{say('Nothing sent yet.')}</p>
            ) : (
              <ul className="overflow-hidden rounded-3xl border border-border bg-card">
                {tickets.map((tk) => (
                  <li key={tk.id} className="border-t border-border first:border-t-0">
                    <button
                      type="button"
                      onClick={() => setSearchParams({ ticket: tk.id })}
                      className="flex min-h-[72px] w-full items-center gap-3 px-4 py-3.5 text-start hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-base font-medium text-foreground">{tk.subject}</span>
                        <span className="mt-0.5 block text-[14px] text-muted-foreground">
                          {t(`supportTickets.status.${tk.status}`)} · {format(new Date(tk.updated_at), 'MMM d, yyyy')}
                        </span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div></div>
          </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
