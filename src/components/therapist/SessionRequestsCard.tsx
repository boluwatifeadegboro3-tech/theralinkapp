import { bookingNeedsPayment, fetchSavedSessionFee } from '@/lib/sessionFee';
import { useEffect, useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { channelId } from '@/lib/realtime';
import { X, Mail, Send, Copy, ChevronDown, Eye, MessageCircle } from 'lucide-react';
import { ClientRequestPreviewDialog } from './ClientRequestPreviewDialog';
import { ChatDrawer } from '@/components/communication/ChatDrawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { format, formatDistanceToNow, dateLanguage } from '@/lib/dateFormat';
import { loadAllClientPrivateDetails, withPrivateDetails } from '@/lib/clientPrivateDetails';
import { useSay } from '@/i18n/plain';
/** Unified request-inbox model. Every stream flattens into this shape. */
type RequestKind = 'connection' | 'session';
type Direction = 'received' | 'sent';
type Status = 'pending' | 'accepted' | 'declined' | 'cancelled' | 'expired' | 'confirmed';

interface Row {
  id: string;
  kind: RequestKind;
  direction: Direction;
  status: Status;
  displayName: string;
  meta: string | null;         // e.g. email, session time
  ageRange?: string | null;    // connection requests only — triage preview
  topGoal?: string | null;     // connection requests only — triage preview
  note: string | null;         // client message
  createdAt: string;
  raw: any;                    // original row for action handlers
  source: 'client_requests' | 'session_requests' | 'public_session_requests' | 'client_invitations' | 'session_slot_proposals';
}

const STATUS_STYLE: Record<Status, string> = {
  pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
  accepted: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  confirmed: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  declined: 'bg-muted text-muted-foreground border-border',
  cancelled: 'bg-muted text-muted-foreground border-border',
  expired: 'bg-muted text-muted-foreground border-border',
};

const STATUS_LABEL: Record<Status, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  confirmed: 'Confirmed',
  declined: 'Declined',
  cancelled: 'Cancelled',
  expired: 'Expired',
};

const FILTER_KEYS = ['all', 'connection', 'session', 'received', 'sent', 'pending', 'accepted', 'declined', 'cancelled'] as const;
type FilterKey = typeof FILTER_KEYS[number];

const countWaiting = (rows: Row[], kind: Row['kind']) =>
  rows.filter((r) => r.kind === kind && r.status === 'pending' && r.direction === 'received').length;

export function SessionRequestsCard({ onOpenCountChange }: { onOpenCountChange?: (count: number) => void } = {}) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const FILTERS: { key: FilterKey; label: string }[] = [
    { key: 'all', label: t('sessionRequestsCard.filterAll') },
    { key: 'connection', label: t('sessionRequestsCard.filterConnection') },
    { key: 'session', label: t('sessionRequestsCard.filterSession') },
    { key: 'received', label: t('sessionRequestsCard.filterReceived') },
    { key: 'sent', label: t('sessionRequestsCard.filterSent') },
    { key: 'pending', label: t('sessionRequestsCard.filterPending') },
    { key: 'accepted', label: t('sessionRequestsCard.filterAccepted') },
    { key: 'declined', label: t('sessionRequestsCard.filterDeclined') },
    { key: 'cancelled', label: t('sessionRequestsCard.filterCancelled') },
  ];
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [declineFor, setDeclineFor] = useState<Row | null>(null);
  const [declineNote, setDeclineNote] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [pastOpen, setPastOpen] = useState(false);
  // Opens where someone is waiting; chosen once when the first load arrives,
  // so answering a request never moves the page under the therapist.
  const [chosenTab, setRequestTab] = useState<'connection' | 'session' | null>(null);
  const requestTab = chosenTab ?? 'connection';
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [chat, setChat] = useState<{ id: string; name: string } | null>(null);
  // This therapist's own therapist_clients ids — session_requests and
  // session_slot_proposals have no direct therapist_id column, so realtime
  // subscriptions to them are scoped by this list instead of left unfiltered.
  const [clientTcIds, setClientTcIds] = useState<string[]>([]);

  const load = async () => {
    if (!user) return;

    // Public inbound session requests (external form)
    const { data: publicReqs } = await supabase.from('public_session_requests')
      .select('id, requester_name, requester_email, context, preferred_times, status, created_at')
      .eq('therapist_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    // Session requests from connected clients
    const [{ data: tcs }, privateDetails] = await Promise.all([
      (supabase as any)
        .from('therapist_clients')
        .select('id, client_user_id, settings')
        .eq('therapist_user_id', user.id)
        .eq('status', 'active'),
      loadAllClientPrivateDetails(),
    ]);
    const tcRows = ((tcs || []) as { id: string; client_user_id: string; settings?: unknown }[]).map((r) => ({
      ...r,
      settings: withPrivateDetails(r.settings, privateDetails.byConnection.get(r.id)) as { custom_label?: string | null },
    }));
    setClientTcIds(tcRows.map(r => r.id));
    let clientSessionReqs: any[] = [];
    let slotProposals: Array<{
      id: string;
      therapist_client_id: string;
      slot_1: string;
      slot_2: string | null;
      slot_3: string | null;
      duration_minutes: number;
      message: string | null;
      status: string;
      accepted_slot_index: number | null;
      created_at: string;
      expires_at: string | null;
      clientName: string;
    }> = [];
    let userNameMap = new Map<string, string>();
    if (tcRows.length > 0) {
      const tcIds = tcRows.map(r => r.id);
      const userIds = tcRows.map(r => r.client_user_id);
      const [{ data: reqRows }, { data: profs }, { data: proposalRows }] = await Promise.all([
        (supabase as any).from('session_requests')
          .select('id, therapist_client_id, proposed_time, client_note, status, created_at, is_free_consultation')
          .in('therapist_client_id', tcIds)
          .order('created_at', { ascending: false })
          .limit(50),
        // Client profiles aren't readable directly; this scoped function
        // returns the name for anyone connected to (or requesting) this therapist.
        supabase.rpc('get_requester_display_names' as never, { _client_ids: userIds } as never),
        supabase.from('session_slot_proposals')
          .select('id, therapist_client_id, slot_1, slot_2, slot_3, duration_minutes, message, status, accepted_slot_index, created_at, expires_at')
          .in('therapist_client_id', tcIds)
          .order('created_at', { ascending: false })
          .limit(50),
      ]);
      clientSessionReqs = reqRows || [];
      userNameMap = new Map(
        ((profs || []) as any[])
          .filter((p) => p.display_name && p.display_name !== 'Client')
          .map((p) => [p.id, p.display_name as string])
      );
      // A name the therapist gave the client wins over everything else.
      for (const r of tcRows) {
        const label = r.settings.custom_label?.trim();
        if (label) userNameMap.set(r.client_user_id, label);
      }
      const userByTc = new Map(tcRows.map(r => [r.id, r.client_user_id]));
      clientSessionReqs = clientSessionReqs.map(r => ({
        ...r,
        clientName: userNameMap.get(userByTc.get(r.therapist_client_id) || '') || say('Client'),
      }));
      slotProposals = (proposalRows || []).map((r) => ({
        ...r,
        clientName: userNameMap.get(userByTc.get(r.therapist_client_id) || '') || say('Client'),
      }));
    }

    // Inbound connection requests
    const { data: crRows } = await supabase.from('client_requests')
      .select('id, client_user_id, message, status, created_at')
      .eq('therapist_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
    const crUserIds = ((crRows || []) as any[]).map(r => r.client_user_id);
    const crInfoMap = new Map<string, { ageRange: string | null; topGoal: string | null }>();
    if (crUserIds.length > 0) {
      // Requester profiles are not directly readable before acceptance, so the
      // real name (and a brief triage preview) comes from a scoped function
      // instead of falling back to "Client" / requiring the full dialog.
      const { data: names } = await supabase.rpc('get_requester_display_names' as never, { _client_ids: crUserIds } as never);
      ((names || []) as any[]).forEach((n: any) => {
        userNameMap.set(n.id, n.display_name || say('Client'));
        crInfoMap.set(n.id, { ageRange: n.age_range || null, topGoal: n.top_goal || null });
      });
      const missing = crUserIds.filter(id => !userNameMap.get(id));
      if (missing.length > 0) {
        const { data: crProfs } = await supabase.from('profiles')
          .select('id, nickname, public_display_name').in('id', missing);
        (crProfs || []).forEach((p: any) =>
          userNameMap.set(p.id, p.public_display_name || p.nickname || say('Client'))
        );
      }
    }

    // Outbound connection invitations
    const { data: invRows } = await supabase.from('client_invitations')
      .select('id, invited_email, status, message, created_at, expires_at, token')
      .eq('therapist_user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    const flat: Row[] = [];

    for (const r of (crRows || []) as any[]) {
      flat.push({
        id: `cr-${r.id}`,
        kind: 'connection',
        direction: 'received',
        status: (r.status === 'pending' ? 'pending' : r.status) as Status,
        displayName: userNameMap.get(r.client_user_id) || t('sessionRequestsCard.clientFallback'),
        meta: t('sessionRequestsCard.wantsToConnect'),
        ageRange: crInfoMap.get(r.client_user_id)?.ageRange ?? null,
        topGoal: crInfoMap.get(r.client_user_id)?.topGoal ?? null,
        note: r.message,
        createdAt: r.created_at,
        raw: r,
        source: 'client_requests',
      });
    }

    for (const r of (invRows || []) as any[]) {
      const isExpired = new Date(r.expires_at) < new Date() && r.status === 'pending';
      flat.push({
        id: `inv-${r.id}`,
        kind: 'connection',
        direction: 'sent',
        status: isExpired ? 'expired' : (r.status as Status),
        displayName: r.invited_email,
        meta: t('sessionRequestsCard.invitationSent'),
        note: r.message,
        createdAt: r.created_at,
        raw: r,
        source: 'client_invitations',
      });
    }

    for (const r of clientSessionReqs) {
      flat.push({
        id: `sr-${r.id}`,
        kind: 'session',
        direction: 'received',
        status: (r.status === 'pending' ? 'pending' : r.status) as Status,
        displayName: r.clientName,
        meta: [r.is_free_consultation ? t('sessionRequestsCard.freeIntro', 'Free intro') : null, new Date(r.proposed_time).toLocaleString(dateLanguage(), {
          weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
        })].filter(Boolean).join(' · '),
        note: r.client_note,
        createdAt: r.created_at,
        raw: r,
        source: 'session_requests',
      });
    }

    for (const r of slotProposals) {
      const slotCount = [r.slot_1, r.slot_2, r.slot_3].filter(Boolean).length;
      const acceptedTime = r.status === 'accepted' && r.accepted_slot_index
        ? [r.slot_1, r.slot_2, r.slot_3][r.accepted_slot_index - 1]
        : null;
      // Same pattern as client_invitations above: the client can no longer
      // accept a proposal past its expires_at (accept_session_slot_proposal
      // rejects it, and SessionSlotPicker's own fetch filters it out), but
      // nothing here ever told the therapist their sent proposal had gone
      // stale — it just stayed "pending" forever.
      const isExpired = !!r.expires_at && new Date(r.expires_at) < new Date() && r.status === 'pending';
      flat.push({
        id: `sp-${r.id}`,
        kind: 'session',
        direction: 'sent',
        status: isExpired ? 'expired' : (r.status === 'pending' ? 'pending' : r.status) as Status,
        displayName: r.clientName,
        meta: acceptedTime
          ? new Date(acceptedTime).toLocaleString(dateLanguage(), { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
          : t('sessionRequestsCard.timesProposed', { count: slotCount }),
        note: r.message,
        createdAt: r.created_at,
        raw: r,
        source: 'session_slot_proposals',
      });
    }

    for (const r of (publicReqs || []) as any[]) {
      flat.push({
        id: `pr-${r.id}`,
        kind: 'session',
        direction: 'received',
        status: (r.status === 'new' ? 'pending' : r.status) as Status,
        displayName: r.requester_name,
        meta: r.requester_email,
        note: r.context,
        createdAt: r.created_at,
        raw: r,
        source: 'public_session_requests',
      });
    }

    flat.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    setRows(flat);
    setRequestTab((current) => current ?? (countWaiting(flat, 'connection') === 0 && countWaiting(flat, 'session') > 0 ? 'session' : 'connection'));
  };
  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited calls resolve, not synchronously in the effect
    load();
    // Realtime: reload when any request-related row for this therapist changes.
    let t: any;
    const debounced = () => { clearTimeout(t); t = setTimeout(load, 250); };
    let channel = supabase
      .channel(`requests-inbox-${user.id}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_requests', filter: `therapist_user_id=eq.${user.id}` }, debounced)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'public_session_requests', filter: `therapist_user_id=eq.${user.id}` }, debounced)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'client_invitations', filter: `therapist_user_id=eq.${user.id}` }, debounced)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'therapist_clients', filter: `therapist_user_id=eq.${user.id}` }, debounced);
    if (clientTcIds.length > 0) {
      const tcFilter = `therapist_client_id=in.(${clientTcIds.join(',')})`;
      channel = channel
        .on('postgres_changes', { event: '*', schema: 'public', table: 'session_requests', filter: tcFilter }, debounced)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'session_slot_proposals', filter: tcFilter }, debounced);
    }
    channel.subscribe();
    return () => { clearTimeout(t); supabase.removeChannel(channel); };
    /* eslint-disable-next-line */
  }, [user, clientTcIds.join(',')]);

  const filtered = useMemo(() => {
    return rows.filter(r => {
      switch (filter) {
        case 'all': return true;
        case 'connection': return r.kind === 'connection';
        case 'session': return r.kind === 'session';
        case 'received': return r.direction === 'received';
        case 'sent': return r.direction === 'sent';
        case 'pending': return r.status === 'pending';
        case 'accepted': return r.status === 'accepted' || r.status === 'confirmed';
        case 'declined': return r.status === 'declined';
        case 'cancelled': return r.status === 'cancelled';
      }
    });
  }, [rows, filter]);

  const openCount = rows.filter(r => r.status === 'pending' && r.direction === 'received').length;
  useEffect(() => { onOpenCountChange?.(openCount); }, [openCount, onOpenCountChange]);

  const respondConnection = async (row: Row, action: 'accepted' | 'declined') => {
    setBusy(row.id);
    // Gate on the request still being pending and read back which rows were
    // actually changed — same guard as respondClientSession, for the same
    // reason: a double-click, retry, or a second open tab racing this same
    // call would otherwise both pass and silently overwrite each other's
    // outcome (e.g. a decline landing after an accept already connected
    // the client).
    const { data: updated, error } = await supabase.from('client_requests')
      .update({ status: action, responded_at: new Date().toISOString() })
      .eq('id', row.raw.id)
      .eq('status', 'pending')
      .select('id');
    setBusy(null);
    if (error) {
      const full = /client limit reached/i.test(error.message || '');
      toast({ title: full ? t('console.addClient.limitReachedTitle', "You've reached your plan's client limit") : t('sessionRequestsCard.errorTitle'), description: full ? say('Upgrade your plan to accept this client. Their request stays here until you do.') : t('sessionRequestsCard.couldNotUpdateRequest'), variant: 'destructive' });
      return;
    }
    if (!updated || updated.length === 0) {
      toast({ title: t('sessionRequestsCard.alreadyHandledTitle'), description: t('sessionRequestsCard.alreadyHandledDesc') });
      setPreviewId(null);
      load();
      return;
    }
    setPreviewId(null);
    toast({
      title: action === 'accepted' ? t('sessionRequestsCard.connectionAccepted') : t('sessionRequestsCard.requestDeclined'),
      description: action === 'accepted'
        ? t('sessionRequestsCard.connectionAcceptedDesc')
        : t('sessionRequestsCard.requestDeclinedDesc'),
    });
    supabase.functions
      .invoke('notify-client-of-connection-response', { body: { requestId: row.raw.id, action } })
      .catch((e) => console.warn('Could not notify client of connection response', e));
    load();
  };

  const respondClientSession = async (row: Row, action: 'confirmed' | 'declined') => {
    // A request can wait past its own time; accepting it then would book (and
    // charge for) a session nobody can join.
    if (action === 'confirmed' && new Date(row.raw.proposed_time) <= new Date()) {
      toast({ title: say('This time has passed'), description: say('Decline the request. If your client paid, they get a full refund.'), variant: 'destructive' });
      return;
    }
    if (!user) return;
    setBusy(row.id);
    // Paid requests are answered on the server: accepting books the session,
    // declining refunds the client in full straight away.
    const { data: paid, error: paidErr } = await supabase.functions.invoke('book-paid-session', {
      body: { action: 'respond', request_id: row.raw.id, decision: action === 'confirmed' ? 'accept' : 'decline' },
    });
    if (!paidErr && paid?.paid) {
      if (action === 'confirmed' && paid.video_session_id) {
        supabase.functions.invoke('sync-video-session-integrations', { body: { video_session_id: paid.video_session_id, action: 'create' } })
          .catch((e) => console.warn('session integration sync failed', e));
        toast({ title: t('sessionRequestsCard.sessionConfirmedTitle'), description: t('sessionRequestsCard.sessionConfirmedDesc') });
      } else {
        toast({
          title: t('sessionRequestsCard.requestDeclined'),
          description: paid.refunded
            ? t('sessionRequestsCard.declinedRefunded', 'Your client has been refunded in full.')
            : t('sessionRequestsCard.declinedRefundFailed', 'The refund did not go through. Refund it from Billing, Payments.'),
          ...(paid.refunded ? {} : { variant: 'destructive' as const }),
        });
      }
      supabase.functions
        .invoke('notify-client-of-session-response', { body: { requestId: row.raw.id, action } })
        .catch((e) => console.warn('Could not notify client of session response', e));
      setBusy(null);
      load();
      return;
    }
    const paidRaw = paidErr as { context?: Response } | null;
    if (paidRaw?.context?.status === 409) {
      const body = await paidRaw.context.json().catch(() => ({}));
      setBusy(null);
      toast({
        title: body?.error === 'time_taken' ? t('sessionRequestsCard.timeTakenTitle', 'That time is no longer free') : t('sessionRequestsCard.alreadyHandledTitle'),
        description: body?.error === 'time_taken' ? t('sessionRequestsCard.timeTakenDesc', 'Your client has been refunded in full.') : t('sessionRequestsCard.alreadyHandledDesc'),
      });
      load();
      return;
    }
    if (paidErr) {
      // With a fee, never fall back to the unpaid path: the client may already
      // have paid for this request.
      let hasFee: boolean;
      try { hasFee = bookingNeedsPayment(await fetchSavedSessionFee(user.id)); } catch { hasFee = true; }
      if (hasFee) {
        setBusy(null);
        toast({ title: t('sessionRequestsCard.errorTitle'), description: t('sessionRequestsCard.couldNotUpdateRequest'), variant: 'destructive' });
        return;
      }
    }
    // Gate on the request still being pending and read back which rows were
    // actually changed: a double-click, retry, or a second open tab racing
    // this same call would otherwise both pass and each book their own
    // video session for the one request.
    const { data: updated, error } = await (supabase as any).from('session_requests')
      .update({ status: action })
      .eq('id', row.raw.id)
      .eq('status', 'pending')
      .select('id');
    if (error) {
      setBusy(null);
      toast({ title: t('sessionRequestsCard.errorTitle'), description: t('sessionRequestsCard.couldNotUpdateRequest'), variant: 'destructive' });
      return;
    }
    if (!updated || updated.length === 0) {
      setBusy(null);
      toast({ title: t('sessionRequestsCard.alreadyHandledTitle'), description: t('sessionRequestsCard.alreadyHandledDesc') });
      load();
      return;
    }

    // Confirming a request books the actual video session so it shows up under
    // Sessions for both sides, with a join link.
    // A saved fee means the client pays before the time is booked: accepting
    // sends the time back for payment instead of booking it.
    let needsPayment = false;
    const freeIntro = row.raw.is_free_consultation === true;
    if (action === 'confirmed' && !freeIntro) {
      try {
        needsPayment = bookingNeedsPayment(await fetchSavedSessionFee(user.id));
      } catch {
        needsPayment = true; // fail closed: never book unpaid because the fee couldn't be read
      }
    }
    if (action === 'confirmed' && needsPayment) {
      const { error: proposalErr } = await supabase.from('session_slot_proposals').insert({
        therapist_client_id: row.raw.therapist_client_id,
        proposed_by: user.id,
        slot_1: new Date(row.raw.proposed_time).toISOString(),
        duration_minutes: 50,
        message: 'The time you asked for. Pay to confirm it.',
        status: 'pending',
      });
      if (proposalErr) {
        await (supabase as any).from('session_requests').update({ status: 'pending' }).eq('id', row.raw.id);
        setBusy(null);
        toast({ title: t('sessionRequestsCard.errorTitle'), description: t('sessionRequestsCard.couldNotUpdateRequest'), variant: 'destructive' });
        load();
        return;
      }
      toast({ title: say('Accepted. Waiting for payment'), description: say('Your client has been asked to pay your session fee. The session is booked once they pay.') });
      setBusy(null);
      load();
      return;
    }

    if (action === 'confirmed') {
      try {
        const roomName = `theralink-tc-${crypto.randomUUID().slice(0, 12)}`;
        const { data: created, error: createErr } = await (supabase as any)
          .from('therapist_client_video_sessions')
          .insert({
            therapist_client_id: row.raw.therapist_client_id,
            room_name: roomName,
            scheduled_for: new Date(row.raw.proposed_time).toISOString(),
            duration_minutes: 50,
            notes: row.raw.client_note || null,
            created_by: user.id,
            ...(freeIntro ? { is_free_consultation: true } : {}),
          })
          .select('id')
          .single();
        if (createErr) throw createErr;
        if (created?.id) {
          supabase.functions
            .invoke('sync-video-session-integrations', {
              body: { video_session_id: created.id, action: 'create' },
            })
            .catch((e) => console.warn('session integration sync failed', e));
        }
        toast({
          title: t('sessionRequestsCard.sessionConfirmedTitle'),
          description: t('sessionRequestsCard.sessionConfirmedDesc'),
        });
      } catch (e: any) {
        toast({
          title: t('sessionRequestsCard.confirmedNotBookedTitle'),
          description: e?.message || t('sessionRequestsCard.confirmedNotBookedDesc'),
          variant: 'destructive',
        });
      }
    } else {
      toast({ title: t('sessionRequestsCard.requestDeclined') });
    }
    supabase.functions
      .invoke('notify-client-of-session-response', { body: { requestId: row.raw.id, action } })
      .catch((e) => console.warn('Could not notify client of session response', e));
    setBusy(null);
    load();
  };

  const cancelClientSession = async (row: Row) => {
    setBusy(row.id);
    const { error } = await supabase.functions.invoke('cancel-session', {
      body: { session_request_id: row.raw.id, reason: 'cancel' },
    });
    setBusy(null);
    if (error) {
      toast({ title: t('sessionRequestsCard.couldNotCancelSession'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: t('sessionRequestsCard.sessionCancelledTitle'), description: t('sessionRequestsCard.sessionCancelledDesc') });
    load();
  };


  const respondPublic = async (row: Row, action: 'accept' | 'decline', note?: string) => {
    setBusy(row.id);
    const { error } = await supabase.functions.invoke('respond-session-request', {
      body: { requestId: row.raw.id, action, note: note || undefined },
    });
    setBusy(null);
    if (error) { toast({ title: t('sessionRequestsCard.errorTitle'), description: error.message, variant: 'destructive' }); return; }
    toast({ title: action === 'accept' ? t('sessionRequestsCard.accept') : t('sessionRequestsCard.decline') });
    setDeclineFor(null); setDeclineNote('');
    load();
  };

  const cancelProposal = async (row: Row) => {
    setBusy(row.id);
    const { error } = await supabase
      .from('session_slot_proposals')
      .update({ status: 'cancelled' })
      .eq('id', row.raw.id)
      .eq('status', 'pending');
    setBusy(null);
    if (error) { toast({ title: t('sessionRequestsCard.errorTitle'), description: t('sessionRequestsCard.couldNotCancelProposal'), variant: 'destructive' }); return; }
    toast({ title: t('sessionRequestsCard.proposalCancelled') });
    load();
  };

  const cancelInvite = async (row: Row) => {
    setBusy(row.id);
    const { error } = await supabase.from('client_invitations')
      .update({ status: 'cancelled', responded_at: new Date().toISOString() })
      .eq('id', row.raw.id);
    setBusy(null);
    if (error) { toast({ title: t('sessionRequestsCard.errorTitle'), description: t('sessionRequestsCard.couldNotCancelInvite'), variant: 'destructive' }); return; }
    toast({ title: t('sessionRequestsCard.invitationCancelled') });
    load();
  };

  const copyInviteLink = (row: Row) => {
    const url = `https://theralinkapp.me/invite/${row.raw.token}`;
    navigator.clipboard.writeText(url).then(
      () => toast({ title: t('sessionRequestsCard.linkCopied') }),
      () => toast({ title: t('sessionRequestsCard.couldNotCopy'), variant: 'destructive' })
    );
  };

  const openChat = async (row: Row) => {
    if (!user) return;
    const { data } = await (supabase as any)
      .from('therapist_clients')
      .select('id')
      .eq('therapist_user_id', user.id)
      .eq('client_user_id', row.raw.client_user_id)
      .eq('status', 'active')
      .maybeSingle();
    if (!data?.id) {
      toast({ title: t('sessionRequestsCard.notConnectedYetTitle'), description: t('sessionRequestsCard.notConnectedYetDesc'), variant: 'destructive' });
      return;
    }
    setChat({ id: data.id, name: row.displayName });
  };

  const renderRow = (row: Row) => (
    <RequestRow
      key={row.id}
      row={row}
      busy={busy === row.id}
      onAcceptConnection={() => respondConnection(row, 'accepted')}
      onDeclineConnection={() => respondConnection(row, 'declined')}
      onConfirmSession={() => respondClientSession(row, 'confirmed')}
      onDeclineSession={() => respondClientSession(row, 'declined')}
      onAcceptPublic={() => respondPublic(row, 'accept')}
      onDeclinePublicOpen={() => setDeclineFor(row)}
      onCancelInvite={() => cancelInvite(row)}
      onCancelSession={() => cancelClientSession(row)}
      onCancelProposal={() => cancelProposal(row)}
      onCopyInvite={() => copyInviteLink(row)}
      onPreview={() => setPreviewId(row.raw.id)}
      onMessage={() => openChat(row)}
    />
  );

  const isOpen = (r: Row) => r.status === 'pending' || (r.kind === 'session' && r.status === 'confirmed');
  const openConnections = rows.filter((r) => r.kind === 'connection' && isOpen(r));
  const openSessions = rows.filter((r) => r.kind === 'session' && isOpen(r));
  const pastRows = rows.filter((r) => !isOpen(r));
  const activeOpen = requestTab === 'connection' ? openConnections : openSessions;

  return (
    <div className="space-y-6">
        {/* Connection vs session requests — a two-option switch instead of
            always showing both stacked sections at once. */}
        <div
          className="grid grid-cols-2 gap-1 rounded-2xl bg-muted/70 p-1"
          role="tablist"
          aria-label={t('sessionRequestsCard.requestTypeAriaLabel')}
        >
          <button
            type="button"
            role="tab"
            aria-selected={requestTab === 'connection'}
            onClick={() => setRequestTab('connection')}
            className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              requestTab === 'connection' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t('sessionRequestsCard.peopleTab', 'People')}{countWaiting(rows, 'connection') > 0 && ` · ${countWaiting(rows, 'connection')}`}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={requestTab === 'session'}
            onClick={() => setRequestTab('session')}
            className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
              requestTab === 'session' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t('sessionRequestsCard.sessionsTab', 'Sessions')}{countWaiting(rows, 'session') > 0 && ` · ${countWaiting(rows, 'session')}`}
          </button>
        </div>

        {activeOpen.length === 0 ? (
          <p className="rounded-3xl border border-card-border bg-card px-5 py-6 text-center text-sm text-muted-foreground">
            {requestTab === 'connection' ? t('sessionRequestsCard.noConnectionRequests') : t('sessionRequestsCard.noSessionRequests')}
          </p>
        ) : (
          <>
            {activeOpen.some((r) => r.direction === 'received') && (
              <section className="space-y-3" aria-labelledby="requests-waiting">
                <h2 id="requests-waiting" className="px-1 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  {t('sessionRequestsCard.waitingForYou', 'Waiting for you')}
                </h2>
                <div className="space-y-3">{activeOpen.filter((r) => r.direction === 'received').map(renderRow)}</div>
              </section>
            )}
            {activeOpen.some((r) => r.direction === 'sent') && (
              <section className="space-y-3" aria-labelledby="requests-sent">
                <h2 id="requests-sent" className="px-1 text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  {requestTab === 'connection' ? t('sessionRequestsCard.youInvited', 'You invited') : t('sessionRequestsCard.youOffered', 'Times you offered')}
                </h2>
                <div className="space-y-3">{activeOpen.filter((r) => r.direction === 'sent').map(renderRow)}</div>
              </section>
            )}
          </>
        )}

        {/* Everything already dealt with, folded away */}
        {pastRows.length > 0 && (
          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setPastOpen((o) => !o)}
              aria-expanded={pastOpen}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {t('sessionRequestsCard.pastRequests', { count: pastRows.length })}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform ${pastOpen ? 'rotate-180' : ''}`} />
            </button>
            {pastOpen && (
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {FILTERS.map((f) => (
                    <button
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        filter === f.key
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-2">{pastRows.filter((r) => filtered.includes(r)).map(renderRow)}</div>
              </div>
            )}
          </div>
        )}
      <ClientRequestPreviewDialog
        requestId={previewId}
        onOpenChange={(o) => !o && setPreviewId(null)}
        busy={!!busy}
        onAccept={() => {
          const row = rows.find((r) => r.source === 'client_requests' && r.raw.id === previewId);
          if (row) respondConnection(row, 'accepted');
        }}
        onDecline={() => {
          const row = rows.find((r) => r.source === 'client_requests' && r.raw.id === previewId);
          if (row) respondConnection(row, 'declined');
        }}
      />

      {chat && (
        <ChatDrawer
          open={!!chat}
          onOpenChange={(o) => !o && setChat(null)}
          therapistClientId={chat.id}
          otherPartyName={chat.name}
          viewerRole="therapist"
        />
      )}

      <Dialog open={!!declineFor} onOpenChange={o => !o && setDeclineFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('sessionRequestsCard.declinePolitelyTitle')}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{t('sessionRequestsCard.declinePolitelyDesc')}</p>
          <Textarea value={declineNote} onChange={e => setDeclineNote(e.target.value)} rows={3} placeholder="(optional)" maxLength={500} />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setDeclineFor(null)}>{t('sessionRequestsCard.cancel')}</Button>
            <Button onClick={() => declineFor && respondPublic(declineFor, 'decline', declineNote)}>{t('sessionRequestsCard.sendDecline')}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface RowProps {
  row: Row;
  busy: boolean;
  onAcceptConnection: () => void;
  onDeclineConnection: () => void;
  onConfirmSession: () => void;
  onDeclineSession: () => void;
  onAcceptPublic: () => void;
  onDeclinePublicOpen: () => void;
  onCancelInvite: () => void;
  onCancelSession: () => void;
  onCancelProposal: () => void;
  onCopyInvite: () => void;
  onPreview: () => void;
  onMessage: () => void;
}

function RequestRow(p: RowProps) {
  const say = useSay();
  const [openedAt] = useState(() => Date.now());
  const { t } = useTranslation('therapist');
  const { row } = p;
  const isPending = row.status === 'pending';

  const isNew = isPending && row.direction === 'received';
  // The time asked for is what the therapist decides on, so it gets its own full line.
  const askedFor = isNew && row.source === 'session_requests' ? format(new Date(row.raw.proposed_time), 'EEEE d MMMM, HH:mm') : null;
  const subline = askedFor
    ? [row.raw.is_free_consultation ? t('sessionRequestsCard.freeIntro', 'Free intro') : null, say('Waiting {{time}}', { time: formatDistanceToNow(new Date(row.createdAt)) })].filter(Boolean).join(' · ')
    : row.direction === 'sent'
    ? (row.source === 'client_invitations'
        ? t('sessionRequestsCard.sentAgo', 'Sent {{when}}', { when: formatDistanceToNow(new Date(row.createdAt), { addSuffix: true }) })
        : [row.meta, formatDistanceToNow(new Date(row.createdAt), { addSuffix: true })].filter(Boolean).join(' · '))
    : [row.kind === 'connection' ? t('sessionRequestsCard.wantsToWork', 'Wants to work with you') : row.meta, formatDistanceToNow(new Date(row.createdAt), { addSuffix: true })].filter(Boolean).join(' · ');
  const statusLabel = row.status === 'pending' && row.direction === 'sent'
    ? t('sessionRequestsCard.statusWaiting', 'Waiting')
    : say(STATUS_LABEL[row.status] ?? row.status);

  return (
    <div className="space-y-3 rounded-3xl border border-card-border bg-card p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
          {(row.displayName || '?').charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-foreground">{row.displayName}</p>
          <p className="text-sm text-muted-foreground">{subline}</p>
        </div>
        {!isNew && (
          <Badge variant="outline" className={`shrink-0 rounded-full text-[11px] ${STATUS_STYLE[row.status] ?? ''}`}>{statusLabel}</Badge>
        )}
      </div>
      {askedFor && <p className="font-display text-[22px] leading-snug text-foreground">{askedFor}</p>}
      {isNew && openedAt - Date.parse(row.createdAt) >= 86_400_000 && <p className="text-sm font-medium text-foreground">{say('Waiting more than a day. Review and reply when you can.')}</p>}
      {(row.topGoal || row.ageRange) && (
        <dl className="space-y-2 rounded-2xl bg-muted/50 px-4 py-3">
          {row.topGoal && (
            <div>
              <dt className="text-xs text-muted-foreground">{t('sessionRequestsCard.lookingFor', 'Looking for help with')}</dt>
              <dd className="text-sm text-foreground">{row.topGoal}</dd>
            </div>
          )}
          {row.ageRange && (
            <div className={row.topGoal ? 'border-t border-border/60 pt-2' : ''}>
              <dt className="text-xs text-muted-foreground">{t('sessionRequestsCard.age', 'Age')}</dt>
              <dd className="text-sm text-foreground">{row.ageRange}</dd>
            </div>
          )}
        </dl>
      )}
      {row.note && <p className="text-sm text-foreground/80">“{row.note}”</p>}

      {isPending && row.direction === 'received' && (
        <div className="flex gap-2 pt-1 flex-wrap">
          {row.source === 'client_requests' && (
            // Accept and decline both open the intake review first, so the
            // therapist always reads the intake form before deciding.
            <div className="w-full">
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" className="h-11 rounded-full" onClick={p.onPreview} disabled={p.busy}>
                  <Eye className="h-4 w-4 mr-1" aria-hidden="true" /> {t('sessionRequestsCard.readIntake', 'Read intake')}
                </Button>
                <Button className="h-11 rounded-full" onClick={p.onPreview} disabled={p.busy}>
                  {t('sessionRequestsCard.accept')}
                </Button>
              </div>
              <button type="button" onClick={p.onPreview} disabled={p.busy} className="mt-2 w-full py-1 text-center text-sm text-muted-foreground hover:text-foreground">
                {t('sessionRequestsCard.decline')}
              </button>
            </div>
          )}
          {row.source === 'session_requests' && (
            <div className="grid w-full grid-cols-2 gap-2">
              <Button className="h-11 rounded-full" onClick={p.onConfirmSession} disabled={p.busy}>
                {t('sessionRequestsCard.accept')}
              </Button>
              <Button variant="outline" className="h-11 rounded-full" onClick={p.onDeclineSession} disabled={p.busy}>
                {t('sessionRequestsCard.decline')}
              </Button>
            </div>
          )}
          {row.source === 'public_session_requests' && (
            <div className="grid w-full grid-cols-2 gap-2">
              <Button className="h-11 rounded-full" onClick={p.onAcceptPublic} disabled={p.busy}>
                {t('sessionRequestsCard.accept')}
              </Button>
              <Button variant="outline" className="h-11 rounded-full" onClick={p.onDeclinePublicOpen} disabled={p.busy}>
                {t('sessionRequestsCard.decline')}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Cancelling only applies once a session has been accepted; a waiting
          request is answered with Accept or Decline. */}
      {row.source === 'session_requests' && row.status === 'confirmed' && (
        <div className="pt-1">
          <Button size="sm" variant="ghost" onClick={p.onCancelSession} disabled={p.busy}>
            <X className="h-4 w-4 mr-1" /> {t('sessionRequestsCard.cancelSession')}
          </Button>
        </div>
      )}

      {row.source === 'client_requests' && row.status === 'accepted' && (
        <div className="pt-1">
          <Button size="sm" variant="outline" onClick={p.onMessage} disabled={p.busy}>
            <MessageCircle className="h-4 w-4 mr-1" /> {t('sessionRequestsCard.message')}
          </Button>
        </div>
      )}

      {isPending && row.direction === 'sent' && row.source === 'client_invitations' && (
        <div className="flex gap-2 pt-1 flex-wrap">
          <Button size="sm" variant="outline" onClick={p.onCopyInvite} disabled={p.busy}>
            <Copy className="h-4 w-4 mr-1" /> {t('sessionRequestsCard.copyLink')}
          </Button>
          <Button size="sm" variant="ghost" onClick={p.onCancelInvite} disabled={p.busy}>
            <X className="h-4 w-4 mr-1" /> {t('sessionRequestsCard.cancel')}
          </Button>
        </div>
      )}

      {isPending && row.direction === 'sent' && row.source === 'session_slot_proposals' && (
        <div className="flex gap-2 pt-1 flex-wrap">
          <Button size="sm" variant="ghost" onClick={p.onCancelProposal} disabled={p.busy}>
            <X className="h-4 w-4 mr-1" /> {t('sessionRequestsCard.cancelProposal')}
          </Button>
        </div>
      )}
    </div>
  );
}
