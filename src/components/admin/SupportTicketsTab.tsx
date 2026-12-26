import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { useSay } from '@/i18n/plain';
import { AdminList, AdminRow } from './AdminList';
import { AdminTabs } from './AdminTabs';
import { PersonInitial } from './PeopleTab';

interface TicketRow {
  id: string;
  user_id: string;
  subject: string;
  category: string;
  status: 'open' | 'in_progress' | 'resolved';
  updated_at: string;
}
interface MessageRow { id: string; sender_role: 'user' | 'admin'; body: string; created_at: string }
type Person = { id: string; email: string; nickname: string | null };

/** Ids travel in the address of the request, which has a length limit. */
const IDS_PER_READ = 100;

interface SupportTicketsTabProps {
  /** The ticket on screen; it lives in the address, so a notification can open it. */
  openId: string | null;
  onOpen: (id: string | null) => void;
  onChanged?: () => void;
}

/** Messages to Support: the list, or one conversation. */
export function SupportTicketsTab({ openId, onOpen, onChanged }: SupportTicketsTabProps) {
  const { t } = useTranslation(['admin', 'common']);
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [tickets, setTickets] = useState<TicketRow[] | null>(null);
  const [people, setPeople] = useState<Record<string, Person>>({});
  const [view, setView] = useState<'waiting' | 'closed'>('waiting');
  const [thread, setThread] = useState<{ id: string; messages: MessageRow[] } | null>(null);
  // Kept per ticket, so stepping back to the list never loses a half-written reply.
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const list = useLoadAttempt();
  const conversation = useLoadAttempt();
  const { setFailed: setListFailed, attempt: listAttempt } = list;
  const { setFailed: setThreadFailed, attempt: threadAttempt } = conversation;

  useEffect(() => {
    let live = true;
    void (async () => {
      const { data, error } = await (supabase as any).from('support_tickets')
        .select('id, user_id, subject, category, status, updated_at').order('updated_at', { ascending: false });
      if (!live) return;
      setListFailed(!!error);
      if (error) return;
      const rows = (data as TicketRow[]) ?? [];
      setTickets(rows);
      const ids = [...new Set(rows.map((r) => r.user_id))];
      for (let i = 0; i < ids.length && live; i += IDS_PER_READ) {
        const { data: found } = await supabase.from('profiles').select('id, email, nickname').in('id', ids.slice(i, i + IDS_PER_READ));
        if (live) setPeople((p) => ({ ...p, ...Object.fromEntries((found ?? []).map((x) => [x.id, x as Person])) }));
      }
    })().catch(() => { if (live) setListFailed(true); });
    return () => { live = false; };
  }, [listAttempt, setListFailed]);

  useEffect(() => {
    if (!openId) return;
    let live = true;
    (supabase as any).from('support_ticket_messages').select('id, sender_role, body, created_at')
      .eq('ticket_id', openId).order('created_at', { ascending: true })
      .then(({ data, error }: { data: MessageRow[] | null; error: unknown }) => {
        if (!live) return;
        setThreadFailed(!!error);
        if (!error) setThread({ id: openId, messages: data ?? [] });
      }, () => { if (live) setThreadFailed(true); });
    return () => { live = false; };
  }, [openId, threadAttempt, setThreadFailed]);

  const nameOf = (id: string) => people[id]?.nickname || people[id]?.email || t('supportTicketsTab.unknownUser');
  const category = (key: string) => t(`supportTicketsTab.category.${key}`, key);
  const selected = tickets?.find((x) => x.id === openId);
  const reply = (openId && drafts[openId]) || '';

  const setStatus = async (ticket: TicketRow, status: TicketRow['status']) => {
    try {
      const { error } = await (supabase as any).from('support_tickets').update({ status }).eq('id', ticket.id);
      if (error) { notifyChangeFailed(); return false; }
    } catch { notifyChangeFailed(); return false; }
    setTickets((all) => all && all.map((x) => (x.id === ticket.id ? { ...x, status } : x)));
    onChanged?.();
    return true;
  };

  const send = async (closeAfter: boolean) => {
    if (!user || !selected || !reply.trim()) return;
    setSending(true);
    try {
      const { data, error } = await (supabase as any).from('support_ticket_messages')
        .insert({ ticket_id: selected.id, sender_id: user.id, sender_role: 'admin', body: reply.trim() })
        .select('id, sender_role, body, created_at').single();
      if (error) { notifySaveFailed(); return; }
      setThread((th) => th && th.id === selected.id ? { ...th, messages: [...th.messages, data as MessageRow] } : th);
      setDrafts((d) => ({ ...d, [selected.id]: '' }));
      const next = closeAfter ? 'resolved' : 'in_progress';
      if (next !== selected.status && !(await setStatus(selected, next))) return;
      toast({ title: say('Reply sent') });
      if (closeAfter) onOpen(null);
    } catch { notifySaveFailed(); } finally { setSending(false); }
  };

  const loading = <div role="status" aria-label={t('common:actions.loading')} className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[76px] w-full rounded-[22px]" />)}</div>;
  if (list.failed) return <LoadFailed onRetry={list.retry} />;
  if (!tickets) return loading;

  if (openId) {
    if (!selected) return <LoadFailed onRetry={() => onOpen(null)} message={say('This is no longer here.')} />;
    const email = people[selected.user_id]?.email;
    return (
      <article className="space-y-6">
        <header>
          <h1 className="break-words font-display text-[30px] font-normal leading-tight text-foreground">{selected.subject}</h1>
          <p className="mt-2 break-words text-[15px] text-muted-foreground">{[nameOf(selected.user_id), email !== nameOf(selected.user_id) && email, category(selected.category)].filter(Boolean).join(' · ')}</p>
        </header>
        {conversation.failed ? <LoadFailed onRetry={conversation.retry} />
          : thread?.id !== selected.id ? loading
          : (
            <ol className="space-y-4">
              {thread.messages.map((m) => (
                <li key={m.id} className={`max-w-[88%] rounded-[22px] px-5 py-4 ${m.sender_role === 'admin' ? 'ml-auto bg-sage-pale' : 'border border-card-border bg-card'}`}>
                  <p className="whitespace-pre-wrap break-words text-[16px] leading-relaxed text-foreground">{m.body}</p>
                  <p className="mt-2 text-[14px] text-muted-foreground dark:text-foreground/80">
                    {m.sender_role === 'admin' ? t('supportTicketsTab.supportTeam') : nameOf(selected.user_id)} · {format(new Date(m.created_at), 'd MMM, HH:mm')}
                  </p>
                </li>
              ))}
            </ol>
          )}
        <div className="space-y-3">
          <Label htmlFor="support-reply" className="text-[15px]">{t('common:notificationsPage.actions.reply')}</Label>
          <Textarea id="support-reply" rows={4} value={reply} onChange={(e) => { const text = e.target.value; setDrafts((d) => ({ ...d, [selected.id]: text })); }} placeholder={t('supportTicketsTab.replyPlaceholder')} />
          <Button className="h-14 w-full rounded-full text-[16px]" disabled={sending || !reply.trim()} onClick={() => void send(false)}>{t('common:supportTickets.send')}</Button>
          {selected.status === 'resolved'
            ? <Button variant="outline" className="h-14 w-full rounded-full text-[16px]" disabled={sending} onClick={() => void setStatus(selected, 'open')}>{say('Open again')}</Button>
            : <Button variant="outline" className="h-14 w-full rounded-full text-[16px]" disabled={sending} onClick={() => { if (reply.trim()) void send(true); else void setStatus(selected, 'resolved').then((ok) => { if (ok) onOpen(null); }); }}>{reply.trim() ? say('Send and close') : t('common:actions.close', 'Close')}</Button>}
        </div>
      </article>
    );
  }

  // Unanswered first, longest waiting at the top; then the ones already answered.
  const waiting = tickets.filter((x) => x.status !== 'resolved')
    .sort((a, b) => (a.status === b.status ? a.updated_at.localeCompare(b.updated_at) : a.status === 'open' ? -1 : 1));
  const shown = view === 'waiting' ? waiting : tickets.filter((x) => x.status === 'resolved');
  return (
    <AdminTabs<'waiting' | 'closed'>
      id="support"
      label={t('common:nav.support', 'Support')}
      active={view}
      onChange={setView}
      tabs={[{ key: 'waiting', label: say('Waiting') }, { key: 'closed', label: t('supportTicketsTab.status.resolved') }]}
    >
      {shown.length === 0
        ? <p className="py-8 text-center text-[16px] text-muted-foreground">{view === 'waiting' ? say('Nobody is waiting.') : t('supportTicketsTab.none')}</p>
        : (
          <AdminList>
            {shown.map((x) => (
              <AdminRow
                key={x.id}
                lead={<PersonInitial profile={{ nickname: nameOf(x.user_id), email: '' }} />}
                title={x.subject}
                sub={[nameOf(x.user_id), formatDistanceToNow(new Date(x.updated_at), { addSuffix: true })].join(' · ')}
                value={x.status === 'open' ? t('common:notificationsPage.actions.reply') : x.status === 'in_progress' ? t('supportTicketsTab.status.in_progress') : undefined}
                onClick={() => onOpen(x.id)}
              />
            ))}
          </AdminList>
        )}
    </AdminTabs>
  );
}
