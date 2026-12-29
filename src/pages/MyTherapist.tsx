import { TherapistAvatarImage } from '@/components/common/TherapistPhoto';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { CarePlanTab } from '@/components/client/CarePlanTab';
import { readFunctionError } from '@/lib/functionError';
import { InviteMyTherapistCard } from '@/components/invite/InviteMyTherapistCard';
import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect, useRef } from 'react';
import { channelId } from '@/lib/realtime';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import therapistPhoto from '@/assets/home-valley.webp';
import { AddToCalendarMenu } from '@/components/communication/AddToCalendarMenu';
import { formatDistanceToNow } from 'date-fns';
import { MessageCircle, BookOpen, CheckCircle2, Clock, AlertCircle, UserCheck, Calendar, Target, ClipboardList, ExternalLink, ChevronDown, ChevronUp, ArrowLeft, CreditCard, RotateCcw, HeartHandshake } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { bookingDays, nextOpenTimes, tooSoonToRefund } from '@/lib/openTimes';
import { ChatDrawer, VideoSessionCard } from '@/components/communication';
import { useVideoSessions, VideoSession } from '@/hooks/useVideoSessions';
import { useClientUnreadMessageCount } from '@/hooks/useClientUnreadMessageCount';
import { useToast } from '@/hooks/use-toast';
import { SessionSlotPicker } from '@/components/therapist/SessionSlotPicker';
import { SessionAgenda } from '@/components/session/SessionAgenda';
import { momentImageForPath } from '@/lib/momentImages';
import betweenPhoto from '@/assets/topic-grounding.webp';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { chargeableFee, formatSessionFee } from '@/lib/sessionFee';
import { useApproxLocalPrice, RATES_CREDIT_URL } from '@/lib/localCurrency';
import { AboutMyTherapist } from '@/components/client/AboutMyTherapist';
import { assignmentRoute, externalAssignmentUrl, opensExternally } from '@/lib/assignmentRoutes';

import { isToday } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { PendingInvitationsCard } from '@/components/client/PendingInvitationsCard';
import { ConnectionsCard } from '@/components/dashboard/ConnectionsCard';
import { ConnectionsPanel } from '@/pages/Connections';
import { LoadFailed } from '@/components/common/LoadFailed';
interface TherapistConnection {
  connectionId: string;
  therapistUserId: string;
  therapistName: string;
  therapistAvatar: string | null;
  therapistBio: string | null;
  therapistSpecialties: string[] | null;
  therapistTimezone: string | null;
  connectedAt: string | null;
}

interface Assignment {
  id: string;
  assignment_id?: string | null;
  suggestion_type?: string | null;
  suggestion_target?: string | null;
  resource_url?: string | null;
  title: string;
  instructions: string | null;
  assignment_type: string;
  status: string;
  due_date: string | null;
  created_at: string;
  completed_at?: string | null;
}

interface AvailabilitySlot {
  id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export default function MyTherapist() {
  usePageMeta(PAGE_META.myTherapist);
  const { user } = useAuth();
  const navigate = useNavigate();
  const say = useSay();
  const { t } = useTranslation('common');
  const { t: tT } = useTranslation('therapist');
  const { toast } = useToast();
  const { goBack } = useSmartBack('/dashboard');

  const [connection, setConnection] = useState<TherapistConnection | null>(null);
  const [pendingInvite, setPendingInvite] = useState<{ therapistName: string } | null>(null);
  /** Every active connection, so someone seeing several therapists can switch. */
  const [connections, setConnections] = useState<Array<{ id: string; therapistUserId: string; name: string; avatar: string | null }>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const unreadMessageCount = useClientUnreadMessageCount(connection?.connectionId);
  /**
   * Deep links from the therapist's public profile and from message
   * notifications say which therapist to show and whether to open the
   * conversation straight away.
   */
  const [searchParams] = useSearchParams();
  const wantedTherapistId = searchParams.get('therapist');
  const wantedConnectionId = searchParams.get('connection');
  const wantsChat = searchParams.get('chat') === '1' || searchParams.get('tab') === 'messages';


  // Availability / request session state
  const [availabilitySlots, setAvailabilitySlots] = useState<AvailabilitySlot[]>([]);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string | null>(null);
  // Times this therapist already has booked with anyone (times only, never who).
  const [takenTimes, setTakenTimes] = useState<Array<{ starts_at: string; ends_at: string }>>([]);
  const [requestNote, setRequestNote] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [pendingRequests, setPendingRequests] = useState<Array<{ id: string; proposed_time: string; client_note: string | null; status: string }>>([]);
  const [cancellingRequestId, setCancellingRequestId] = useState<string | null>(null);
  // Notifications and emails about exercises open straight on that section.
  const [activeTab, setActiveTab] = useState(() => {
    const wanted = searchParams.get('tab');
    return wanted === 'care' || wanted === 'plan' || wanted === 'exercises' ? 'care' : 'sessions';
  });
  const bookRef = useRef<HTMLElement | null>(null);
  // "Book a session" stays folded until someone asks for a time.
  const [bookOpen, setBookOpen] = useState(false);
  const openBooking = () => {
    setBookOpen(true);
    window.setTimeout(() => bookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };
  const [rescheduleOriginalSession, setRescheduleOriginalSession] = useState<VideoSession | null>(null);

  // Exercise completion state
  const [completionDialogOpen, setCompletionDialogOpen] = useState(false);
  const [completingAssignment, setCompletingAssignment] = useState<Assignment | null>(null);
  const [completionNotes, setCompletionNotes] = useState('');
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [openedAt] = useState(() => Date.now());

  const handleDisconnect = async () => {
    if (!connection || !user) return;
    setDisconnecting(true);
    const { error } = await supabase
      .from('therapist_clients')
      .update({ status: 'ended' })
      .eq('id', connection.connectionId)
      .eq('client_user_id', user.id);
    setDisconnecting(false);
    if (error) {
      toast({ title: t('myTherapist.couldNotDisconnect'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: t('myTherapist.disconnected'), description: t('myTherapist.disconnectedDesc') });
    setConnection(null);
    // Explicit destination (not goBack): the connection just ended, so
    // wherever history came from may assume it's still active. replace so
    // the forward button can't resurrect the now-stale connected view.
    navigate('/dashboard', { replace: true });
  };


  const { sessions, loading: sessionsLoading, refetch: refetchSessions } = useVideoSessions({
    therapistClientId: connection?.connectionId,
  });
  const { fee: savedTherapistFee } = useSavedSessionFee(connection?.therapistUserId);
  // Only a fee the therapist can take by card is asked for; otherwise requests are free.
  const sessionFee = chargeableFee(savedTherapistFee);
  // A therapist offering a free intro gives each connection one free first request.
  const [freeIntroFor, setFreeIntroFor] = useState<string | null>(null);
  const connectionIdForIntro = connection?.connectionId;
  useEffect(() => {
    if (!connectionIdForIntro) return;
    let alive = true;
    void supabase.rpc('free_intro_available', { p_therapist_client_id: connectionIdForIntro }).then(({ data }) => {
      if (alive) setFreeIntroFor(data === true ? connectionIdForIntro : null);
    });
    return () => { alive = false; };
  }, [connectionIdForIntro]);
  const freeIntro = !!connectionIdForIntro && freeIntroFor === connectionIdForIntro;
  const usingFreeIntro = freeIntro && !rescheduleOriginalSession;
  const requestFee = usingFreeIntro ? null : sessionFee;
  // Roughly what the fee is in the client's own currency (display only).
  const approxFee = useApproxLocalPrice(sessionFee);

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/immutability -- async fetch-on-mount (setState runs after the awaited calls resolve); fetchConnection is a ~140-line function declared below, only ever invoked after mount, by which point it's assigned
    fetchConnection();

    const channel = supabase
      .channel(`my-therapist-${user.id}-${channelId()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'therapist_clients',
          filter: `client_user_id=eq.${user.id}`,
        },
        () => fetchConnection(true)
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, selectedId]);

  // Live updates: requests, homework and payments for this connection show
  // as soon as they change, and everything is re-read when the person comes
  // back to the tab, so nothing needs a refresh.
  const liveConnectionId = connection?.connectionId;
  useEffect(() => {
    if (!user || !liveConnectionId) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { void fetchConnection(true); refetchSessions(); }, 300);
    };
    const channel = supabase
      .channel(`my-therapist-live-${liveConnectionId}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'session_requests', filter: `therapist_client_id=eq.${liveConnectionId}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'therapist_assignments', filter: `client_id=eq.${user.id}` }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'session_charges', filter: `client_id=eq.${user.id}` }, refresh)
      .subscribe();
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisible);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetchConnection is a plain function redeclared each render; the subscription only depends on who and which connection
  }, [user?.id, liveConnectionId]);

  // Back from paying for a session request: confirm it reached the therapist.
  const paidRequestId = searchParams.get('requested');
  useEffect(() => {
    if (!paidRequestId || !user) return;
    let live = true;
    (async () => {
      for (let i = 0; i < 8 && live; i++) {
        const { data } = await supabase.functions.invoke('book-paid-session', { body: { action: 'verify', charge_id: paidRequestId } });
        if (!live) return;
        if (data?.requested) {
          toast({ title: t('myTherapist.paidRequestSentTitle', 'Paid. Your request is on its way'), description: t('myTherapist.paidRequestSentShort', "You'll get a notification when it's answered. If it's declined, you're refunded straight away.") });
          fetchConnection();
          break;
        }
        if (data?.refunded) {
          toast({ title: t('myTherapist.paidRequestRefundedTitle', 'That time was just taken'), description: t('myTherapist.paidRequestRefundedDesc', "You've been refunded in full. Please pick another time."), variant: 'destructive' });
          break;
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (live) navigate('/my-therapist', { replace: true });
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paidRequestId, user?.id]);

  const fetchConnection = async (quiet = false) => {
    if (!user) return;
    if (!quiet) setLoading(true);

    try {
    // A person can be connected to more than one therapist, so fetch every
    // active link and work with the selected one (the first by default).
    const { data: allConns, error: connsError } = await supabase
      .from('therapist_clients')
      .select('id, therapist_user_id, connected_at')
      .eq('client_user_id', user.id)
      .eq('status', 'active')
      .order('connected_at', { ascending: true });

    // A failed read must not look like having no therapist.
    if (connsError) throw connsError;
    setLoadFailed(false);

    const rows = (allConns as any[]) ?? [];
    if (rows.length === 0) {
      setConnections([]);
      setConnection(null);

      // No active connection — but a client with an unanswered invite
      // shouldn't see the same "no therapist yet" empty state as someone
      // who's never had one.
      const { data: pendingRows, error: pendingError } = await supabase
        .from('therapist_clients')
        .select('therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'pending')
        .order('invited_at', { ascending: false })
        .limit(1);
      if (pendingError) throw pendingError;
      const pendingRow = ((pendingRows as any[]) ?? [])[0];
      if (pendingRow) {
        const { data: d } = await (supabase.rpc as any)('get_connected_therapist_display', {
          p_therapist_user_id: pendingRow.therapist_user_id,
        }).maybeSingle();
        setPendingInvite({ therapistName: d?.display_name || t('myTherapist.defaultName') });
      } else {
        setPendingInvite(null);
      }

      setLoading(false);
      return;
    }
    setPendingInvite(null);

    const connData =
      rows.find((r) => r.id === selectedId) ??
      rows.find((r) => r.id === wantedConnectionId) ??
      rows.find((r) => r.therapist_user_id === wantedTherapistId) ??
      rows[0];
    if (!selectedId) setSelectedId(connData.id);
    if (wantsChat) setChatOpen(true);

    // Both only need connData.therapist_user_id — run together rather than
    // one after another.
    const [{ data: profile }, { data: display }, { data: timeZone }] = await Promise.all([
      supabase
        .from('therapist_profiles_public')
        .select('id, nickname, therapist_bio, therapist_avatar_url, therapist_specialties')
        .eq('id', connData.therapist_user_id)
        .maybeSingle(),
      // Prefer the therapist's public display name over their internal
      // nickname so the client sees the real name/photo they registered
      // with (fixes the "YO / Your Therapist" placeholder shown when
      // nickname wasn't set).
      (supabase.rpc as any)('get_connected_therapist_display', {
        p_therapist_user_id: connData.therapist_user_id,
      }).maybeSingle(),
      // Their weekly times are on their clock, so booking needs their time zone.
      (supabase.rpc as any)('get_connected_therapist_time_zone', {
        p_therapist_user_id: connData.therapist_user_id,
      }),
    ]);

    // Names for the switcher — one lookup per connection, small list.
    const others = await Promise.all(
      rows.map(async (r: any) => {
        if (r.id === connData.id) {
          return {
            id: r.id,
            therapistUserId: r.therapist_user_id,
            name: display?.display_name || profile?.nickname || t('myTherapist.defaultName'),
            avatar: display?.avatar_url || profile?.therapist_avatar_url || null,
          };
        }
        const { data: d } = await (supabase.rpc as any)('get_connected_therapist_display', {
          p_therapist_user_id: r.therapist_user_id,
        }).maybeSingle();
        return {
          id: r.id,
          therapistUserId: r.therapist_user_id,
          name: d?.display_name || t('myTherapist.defaultName'),
          avatar: d?.avatar_url || null,
        };
      }),
    );
    setConnections(others);

    setConnection({
      connectionId: connData.id,
      therapistUserId: connData.therapist_user_id,
      therapistName: display?.display_name || profile?.nickname || t('myTherapist.defaultName'),
      therapistAvatar: display?.avatar_url || profile?.therapist_avatar_url || null,
      therapistBio: profile?.therapist_bio || null,
      therapistSpecialties: profile?.therapist_specialties || null,
      therapistTimezone: typeof timeZone === 'string' ? timeZone : null,
      connectedAt: connData.connected_at,
    });



    // These three don't depend on each other — run them together.
    setLoadingAvailability(true);
    const [{ data: assignmentsData }, { data: slotsData }, { data: pendingReqs }] = await Promise.all([
      supabase
        .from('therapist_assignments')
        .select('id, title, instructions, assignment_type, assignment_id, suggestion_type, suggestion_target, resource_url, status, due_date, created_at, completed_at')
        .eq('client_id', user.id)
        .order('created_at', { ascending: false }),
      (supabase as any)
        .from('therapist_availability_slots')
        .select('*')
        .eq('therapist_id', connData.therapist_user_id)
        .eq('is_active', true)
        .order('day_of_week', { ascending: true }),
      (supabase as any)
        .from('session_requests')
        .select('id, proposed_time, client_note, status')
        .eq('therapist_client_id', connData.id)
        .eq('status', 'pending')
        .order('proposed_time', { ascending: true }),
    ]);

    if (assignmentsData) setAssignments(assignmentsData);
    supabase.rpc('get_therapist_taken_times', { _therapist_client_id: connData.id })
      .then(({ data }) => setTakenTimes(data ?? []));
    setAvailabilitySlots((slotsData as AvailabilitySlot[]) || []);
    setLoadingAvailability(false);
    setPendingRequests((pendingReqs as any[]) || []);
    } catch (err) {
      console.error('MyTherapist fetchConnection failed', err);
      setLoadFailed(true);
      if (quiet) return;
      toast({ title: t('myTherapist.genericError'), description: t('myTherapist.loadErrorDescription'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const cancelSessionRequest = async (id: string) => {
    setCancellingRequestId(id);
    try {
      const { data, error } = await supabase.functions.invoke('cancel-session', {
        body: { session_request_id: id, reason: 'cancel' },
      });
      if (error) throw error;
      setPendingRequests(prev => prev.filter(r => r.id !== id));
      toast({
        title: t('myTherapist.requestCancelled'),
        ...(data?.refunded ? { description: t('myTherapist.requestRefunded', "You've been refunded in full.") } : {}),
      });
    } catch {
      toast({ title: t('myTherapist.genericError'), description: t('myTherapist.couldNotCancelRequest'), variant: 'destructive' });
    } finally {
      setCancellingRequestId(null);
    }
  };

  const cancelConfirmedSession = async (sessionId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('cancel-session', {
        body: { video_session_id: sessionId, reason: 'cancel' },
      });
      if (error) throw error;
      toast({
        title: t('myTherapist.requestCancelled'),
        description: data?.refunded
          ? t('myTherapist.cancelRefunded', { defaultValue: 'Your payment will be refunded in full.' })
          : data?.fee_kept
            ? t('myTherapist.cancelFeeKept', { defaultValue: 'This was under 24 hours before the session, so the fee is not refunded. You can message your therapist.' })
            : undefined,
      });
      refetchSessions();
    } catch {
      toast({ title: t('myTherapist.genericError'), description: t('myTherapist.couldNotCancelRequest'), variant: 'destructive' });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-primary/15 text-primary border-primary/30"><CheckCircle2 className="h-3 w-3 mr-1" />{t('myTherapist.statusCompleted')}</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="border-amber-500/50 text-amber-600 dark:text-amber-400"><Clock className="h-3 w-3 mr-1" />{t('myTherapist.statusInProgress')}</Badge>;
      default:
        return <Badge variant="outline" className="border-border text-muted-foreground"><AlertCircle className="h-3 w-3 mr-1" />{t('myTherapist.statusPending')}</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'track': return <BookOpen className="h-4 w-4" />;
      case 'skill': return <TheralinkMark className="h-4 w-4" />;
      case 'module': return <Target className="h-4 w-4" />;
      case 'journal_prompt': return <ClipboardList className="h-4 w-4" />;
      default: return <ClipboardList className="h-4 w-4" />;
    }
  };

  const getStartPath = (assignment: Assignment): string | null => {
    return assignmentRoute(assignment);
  };

  const openCompletionDialog = (assignment: Assignment) => {
    setCompletingAssignment(assignment);
    setCompletionNotes('');
    setCompletionDialogOpen(true);
  };

  const submitCompletion = async () => {
    if (!completingAssignment) return;
    setSubmittingCompletion(true);
    try {
      const { error } = await (supabase as any)
        .from('therapist_assignments')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
          client_notes: completionNotes.trim() || null,
        })
        .eq('id', completingAssignment.id);
      if (error) throw error;
      toast({ title: t('myTherapist.assignmentCompleted') });
      setAssignments(prev => prev.map(a =>
        a.id === completingAssignment.id ? { ...a, status: 'completed' } : a
      ));
      setCompletionDialogOpen(false);
    } catch {
      toast({ title: t('myTherapist.genericError'), description: t('myTherapist.couldNotCompleteAssignment'), variant: 'destructive' });
    } finally {
      setSubmittingCompletion(false);
    }
  };

  /** A time is unavailable once the therapist has a confirmed session overlapping it. */
  const isSlotTaken = (start: Date): boolean => {
    const from = start.getTime();
    const to = from + 50 * 60_000;
    return takenTimes.some((tt) => new Date(tt.starts_at).getTime() < to && new Date(tt.ends_at).getTime() > from);
  };

  const handleRequestSession = (start: Date) => {
    setSelectedSlotTime(start.toISOString());
    setRequestDialogOpen(true);
  };

  const submitSessionRequest = async () => {
    if (!connection || !user || !selectedSlotTime) return;
    setSubmittingRequest(true);
    try {
      let rescheduledFromId: string | null = null;
      if (rescheduleOriginalSession) {
        // Best-effort lookup of the original request row, so the therapist's
        // inbox can show this is a reschedule, not an unrelated new request.
        const { data: origReq } = await (supabase as any)
          .from('session_requests')
          .select('id')
          .eq('therapist_client_id', connection.connectionId)
          .eq('proposed_time', rescheduleOriginalSession.scheduled_for)
          .eq('status', 'confirmed')
          .maybeSingle();
        rescheduledFromId = origReq?.id ?? null;

        const { error: cancelError } = await supabase.functions.invoke('cancel-session', {
          body: { video_session_id: rescheduleOriginalSession.id, reason: 'reschedule' },
        });
        if (cancelError) throw cancelError;
      }

      // A saved fee means the client pays first; the request reaches the
      // therapist once the payment goes through (refunded if declined).
      if (requestFee) {
        const { data: pay, error: payErr } = await supabase.functions.invoke('book-paid-session', {
          body: {
            action: 'request',
            therapist_client_id: connection.connectionId,
            proposed_time: new Date(selectedSlotTime).toISOString(),
            note: requestNote.trim() || undefined,
            rescheduled_from_id: rescheduledFromId,
            origin: window.location.origin,
          },
        });
        if (payErr || pay?.error) {
          const body = await readFunctionError(payErr, pay);
          const msg = String(body?.error ?? '');
          throw new Error(msg === 'time_taken' ? 'time_taken' : (msg || 'payment_start_failed'));
        }
        if (pay?.url) { window.location.assign(pay.url); return; }
        if (pay?.already_paid) {
          // This exact time was paid for earlier; the server has now sent it.
          if (pay.refunded) {
            toast({ title: t('myTherapist.paidRequestRefundedTitle', 'That time was just taken'), description: t('myTherapist.paidRequestRefundedDesc', "You've been refunded in full. Please pick another time."), variant: 'destructive' });
          } else {
            toast({ title: t('myTherapist.alreadyPaidSentTitle', 'You already paid for this time'), description: t('myTherapist.alreadyPaidSentDesc', "Your request has been sent to {{name}}. If they decline, you're refunded straight away.", { name: connection.therapistName }) });
          }
          setRequestDialogOpen(false);
          setRequestNote('');
          setSelectedSlotTime(null);
          fetchConnection();
          return;
        }
        // no_payment (admin account): fall through and send it directly.
      }

      const { data: inserted, error } = await (supabase as any)
        .from('session_requests')
        .insert({
          therapist_client_id: connection.connectionId,
          requested_by: user.id,
          proposed_time: selectedSlotTime,
          status: 'pending',
          client_note: requestNote.trim() || null,
          rescheduled_from_id: rescheduledFromId,
          ...(usingFreeIntro ? { is_free_consultation: true } : {}),
        })
        .select('id, proposed_time, client_note, status')
        .single();
      if (error) throw error;
      if (inserted) setPendingRequests(prev => [...prev, inserted as any]);
      if (usingFreeIntro) setFreeIntroFor(null);
      if (inserted?.id) {
        supabase.functions
          .invoke('notify-therapist-of-session-request', { body: { requestId: inserted.id } })
          .catch((e) => console.warn('Could not notify therapist of session request', e));
      }
      toast({
        title: tT('availability.requests.pending'),
        description: t('myTherapist.requestConfirmSoon'),
      });
      setRequestDialogOpen(false);
      setRequestNote('');
      setSelectedSlotTime(null);
      if (rescheduleOriginalSession) {
        setRescheduleOriginalSession(null);
        refetchSessions();
      }
    } catch (err) {
      const taken = String((err as { message?: string } | null)?.message ?? '').includes('time_taken');
      if (taken) {
        setRequestDialogOpen(false);
        if (connection) supabase.rpc('get_therapist_taken_times', { _therapist_client_id: connection.connectionId }).then(({ data }) => setTakenTimes(data ?? []));
      }
      // The server's own reason (for example a fee too small for card
      // payments) is shown as written; unknown failures keep the general line.
      const reason = String((err as { message?: string } | null)?.message ?? '');
      const own = !taken && reason && reason !== 'payment_start_failed' && /\s/.test(reason) ? reason : null;
      toast({ title: taken ? say('That time has just been booked') : t('myTherapist.genericError'), description: taken ? say('Pick another time, or message your therapist about their availability.') : (own ?? t('myTherapist.couldNotSubmitRequest')), variant: 'destructive' });
    } finally {
      setSubmittingRequest(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <BrandLoader className="h-8 w-8" />
      </div>
    );
  }

  if (!connection && loadFailed) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-6">
        <LoadFailed onRetry={() => { void fetchConnection(); }} className="w-full max-w-md" />
        <Button onClick={() => goBack()} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('actions.back')}
        </Button>
      </div>
    );
  }

  if (!connection && pendingInvite) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-8 text-center">
        <Clock className="h-12 w-12 text-muted-foreground" />
        <h1 className="text-xl font-semibold">{t('myTherapist.invitationPending')}</h1>
        <p className="text-muted-foreground max-w-sm">
          {t('myTherapist.invitationPendingDesc', { name: pendingInvite.therapistName })}
        </p>
        <Button onClick={() => goBack()} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('actions.back')}
        </Button>
      </div>
    );
  }

  if (!connection) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-8 text-center">
        <UserCheck className="h-12 w-12 text-muted-foreground" />
        <h1 className="text-xl font-semibold">{t('myTherapist.noConnection')}</h1>
        <p className="text-muted-foreground max-w-sm">{t('myTherapist.noConnectionDesc')}</p>
        {/* One column for everything below, so the form, the folded list and Back
            share an edge on tablets and computers instead of the form alone
            stretching across the screen. */}
        <div className="flex w-full justify-center">
        <div className="w-full max-w-lg space-y-4">
        {/* Invitations and connection requests (formerly "Your support") live here too. */}
        <div className="space-y-3 text-left empty:hidden">
          <PendingInvitationsCard />
          <ConnectionsCard />
        </div>
        <div className="text-left"><InviteMyTherapistCard /></div>
        {/* Requests and history (formerly the Connections page). */}
        <details id="requests" open={typeof window !== 'undefined' && window.location.hash === '#requests'} className="group w-full rounded-2xl border border-border bg-card text-left">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 px-4 text-[15px] font-semibold text-foreground">
            {t('myTherapist.requestsAndHistory', 'Requests and history')}
            <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="border-t border-border px-4 pb-4 pt-2"><ConnectionsPanel /></div>
        </details>
        </div>
        </div>
        <Button onClick={() => goBack()} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t('actions.back')}
        </Button>
      </div>
    );
  }

  const initials = connection.therapistName
    .split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'T';

  const upcomingSessions = sessions.filter(s => s.status === 'scheduled' && new Date(s.scheduled_for) > new Date());
  const pastSessions = sessions.filter(s => s.status !== 'scheduled' || new Date(s.scheduled_for) <= new Date());
  const openTimes = nextOpenTimes(availabilitySlots, connection.therapistTimezone, { isTaken: isSlotTaken });
  const days = openTimes.length === 0 ? [] : bookingDays(openTimes, [
    ...upcomingSessions.map((s) => ({ start: new Date(s.scheduled_for), state: 'booked' as const })),
    ...pendingRequests.map((r) => ({ start: new Date(r.proposed_time), state: 'requested' as const })),
  ]);
  const openDay = days.find((d) => d.key === pickedDay) ?? days.find((d) => d.times.some((time) => !time.state)) ?? days[0];

  return (
    <div className="min-h-screen bg-background">
      <main className="w-full max-w-screen-2xl mx-auto px-5 sm:px-6 lg:px-8 py-6">
        <div className="w-full space-y-8">
        {/* Invitations and connection requests (formerly "Your support"); each hides when empty. */}
        <div className="space-y-3 empty:hidden">
          <PendingInvitationsCard />
          <ConnectionsCard />
        </div>
        {/* My therapists — only when there is more than one active connection */}
        {connections.length > 1 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">{t('myTherapist.myTherapists')}</p>
            <div className="flex flex-wrap gap-2">
              {connections.map((c) => {
                const active = c.id === connection.connectionId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      active ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border hover:bg-accent'
                    }`}
                  >
                    <Avatar className="h-6 w-6">
                      <TherapistAvatarImage src={c.avatar} />
                      <AvatarFallback className="text-[10px]">{c.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <PhotoHeader
          image={therapistPhoto}
          back={{ label: t('actions.back'), onClick: () => goBack() }}
          title={connection.therapistName}
          subtitle={[
            connection.connectedAt ? t('myTherapist.therapistSince', 'Your therapist since {{month}}', { month: format(new Date(connection.connectedAt), 'MMMM') }) : null,
            connection.therapistSpecialties?.slice(0, 3).join(', ') || null,
          ].filter(Boolean).join(' · ')}
        >
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setChatOpen(true)} className="relative inline-flex h-10 items-center gap-2 rounded-full bg-background px-4 text-sm font-semibold text-foreground">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t('myTherapist.message', 'Message')}
              {unreadMessageCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-destructive-foreground">
                  <span className="sr-only">{t('myTherapist.unread', 'unread')}: </span>{unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                </span>
              )}
            </button>
            <button type="button" onClick={() => navigate(`/therapists/${connection.therapistUserId}`)} className="inline-flex h-10 items-center rounded-full border border-background/60 bg-background/15 px-4 text-sm font-semibold text-background">
              {t('myTherapist.profile', 'Profile')}
            </button>
          </div>
        </PhotoHeader>

        {/* Two sections: sessions (and what to talk about), then the care plan. */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid h-auto w-full grid-cols-2 gap-0.5 rounded-full bg-muted p-1">
            <TabsTrigger value="sessions" className="gap-1.5 whitespace-nowrap rounded-full py-2 text-[13px] font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">
              {t('myTherapist.sessions')}
            </TabsTrigger>
            <TabsTrigger value="care" className="gap-1.5 whitespace-nowrap rounded-full py-2 text-[13px] font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">
              {t('myTherapist.carePlanShort', 'Care plan')}
              {assignments.filter(a => a.status !== 'completed').length > 0 && (
                <Badge className="h-5 px-1.5 text-[10px] bg-forest text-forest-foreground">
                  {assignments.filter(a => a.status !== 'completed').length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Sessions: times to confirm, booked sessions, topics and asking for a time */}
          <TabsContent value="sessions" className="mt-6 space-y-8">
        {upcomingSessions[0] && (() => {
          const next = upcomingSessions[0];
          const start = new Date(next.scheduled_for);
          const joinable = start.getTime() - openedAt <= 10 * 60 * 1000;
          return (
            <section aria-labelledby="next-session-title" className="rounded-[22px] bg-[#1F3B2D] p-5 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/75">{t('myTherapist.nextSession', 'Next session')}</p>
              <h2 id="next-session-title" className="mt-1.5 font-display text-2xl leading-tight">{format(start, 'EEEE d MMM, HH:mm')}</h2>
              <p className="mt-1 text-sm text-white/85">{t('myTherapist.nextSessionMeta', 'Video · {{minutes}} minutes · {{when}}', { minutes: next.duration_minutes || 50, when: formatDistanceToNow(start, { addSuffix: true }) })}</p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  disabled={!joinable}
                  onClick={() => navigate(`/session/${next.id}`)}
                  className="flex-1 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#1F3B2D] disabled:opacity-60"
                >
                  {joinable ? t('myTherapist.joinNow', 'Join session') : t('myTherapist.joinOpens', 'Join opens 10 min before')}
                </button>
                <div className="[&_button]:h-full [&_button]:rounded-full [&_button]:border-white/50 [&_button]:bg-transparent [&_button]:text-white">
                  <AddToCalendarMenu session={{ id: next.id, start, durationMinutes: next.duration_minutes, joinPageUrl: `${window.location.origin}/session/${next.id}` }} />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-4 text-[13px] font-medium text-white/80">
                <button
                  type="button"
                  className="hover:text-white hover:underline"
                  onClick={() => {
                    setRescheduleOriginalSession(next);
                    openBooking();
                  }}
                >
                  {t('myTherapist.requestReschedule')}
                </button>
                <span aria-hidden="true">·</span>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button type="button" className="hover:text-white hover:underline">{t('myTherapist.cancelSession', 'Cancel session')}</button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('myTherapist.cancelSessionConfirmTitle', 'Cancel this session?')}</AlertDialogTitle>
                      <AlertDialogDescription>{t('myTherapist.cancelSessionConfirmDesc', '{{name}} will be told. Under 24 hours before the start, a paid session is not refunded.', { name: connection.therapistName })}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('myTherapist.keepSession', 'Keep it')}</AlertDialogCancel>
                      <AlertDialogAction onClick={() => void cancelConfirmedSession(next.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        {t('myTherapist.cancelSession', 'Cancel session')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </section>
          );
        })()}

        {!sessionsLoading && !upcomingSessions[0] && (
          <section aria-labelledby="no-session-title" className="rounded-[22px] border border-border bg-card p-5 text-center">
            <h2 id="no-session-title" className="font-sans text-[15px] font-semibold text-foreground">{t('myTherapist.noSessionBooked', 'No session booked')}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {freeIntro
                ? t('myTherapist.noSessionFreeIntro', 'Your first session with {{name}} is a free intro.', { name: connection.therapistName })
                : t('myTherapist.noSessionBookedHint', 'Ask {{name}} for a time that suits you.', { name: connection.therapistName })}
            </p>
            <Button className="mt-4 h-11 rounded-full px-5" onClick={() => openBooking()}>
              {t('myTherapist.requestASession', 'Request a session')}
            </Button>
          </section>
        )}
            <SessionAgenda key={connection.connectionId} connectionId={connection.connectionId} otherName={connection.therapistName} />
        {/* Pending session slot proposals from therapist */}
        <SessionSlotPicker
          therapistClientId={connection.connectionId}
          therapistName={connection.therapistName}
        />
        {/* Client's own pending session requests (can be cancelled) */}
        {pendingRequests.length > 0 && (
          <Card className="border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                {t('myTherapist.yourPendingRequests')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {pendingRequests.map((r) => (
                <div key={r.id} className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {format(new Date(r.proposed_time), 'EEE, MMM d @ HH:mm')}
                    </p>
                    {r.client_note && (
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{r.client_note}</p>
                    )}
                    <Badge variant="outline" className="mt-1.5 text-[10px]">{t('myTherapist.awaitingTherapist')}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => cancelSessionRequest(r.id)}
                    disabled={cancellingRequestId === r.id}
                  >
                    {cancellingRequestId === r.id ? t('myTherapist.cancelling') : t('actions.cancel')}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
            <div className="space-y-3">
            {sessionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <BrandLoader className="h-6 w-6" />
              </div>
            ) : sessions.length === 0 ? null : (
              <>
                {upcomingSessions.length > 1 && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{tT('workspace.sessions.upcoming')}</p>
                    <div className="space-y-2">
                      {upcomingSessions.slice(1).map(session => (
                        <VideoSessionCard
                          key={session.id}
                          session={session}
                          onJoin={(session) => navigate(`/session/${session.id}`)}
                          onCancel={cancelConfirmedSession}
                          onReschedule={() => {
                            setRescheduleOriginalSession(session);
                            openBooking();
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {pastSessions.length > 0 && (
                  <details className="group rounded-2xl border border-border bg-card">
                    <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                      {t('myTherapist.pastSessionsCount', 'Past sessions ({{count}})', { count: pastSessions.length })}
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="space-y-2 px-3 pb-3">
                      {pastSessions.map(session => (
                        <VideoSessionCard
                          key={session.id}
                          session={session}
                          onJoin={(session) => navigate(`/session/${session.id}`)}
                          showCancelButton={false}
                        />
                      ))}
                    </div>
                  </details>
                )}
              </>
            )}
            </div>
            <section ref={bookRef} aria-label={tT('availability.title')} className="scroll-mt-24 space-y-3">
            {rescheduleOriginalSession && (
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-3 flex items-center justify-between gap-3">
                  <p className="text-xs text-foreground">
                    {t('myTherapist.reschedulingSession', { date: format(new Date(rescheduleOriginalSession.scheduled_for), 'MMM d, yyyy · h:mm a') })}
                  </p>
                  <Button size="sm" variant="ghost" className="h-7 text-xs shrink-0" onClick={() => setRescheduleOriginalSession(null)}>
                    {t('myTherapist.cancelReschedule')}
                  </Button>
                </CardContent>
              </Card>
            )}
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
            <h2>
              <button
                type="button"
                id="book-session-toggle"
                aria-expanded={bookOpen}
                aria-controls="book-session-panel"
                onClick={() => setBookOpen((open) => !open)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-4 text-left text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                {t('myTherapist.bookASession', 'Book a session')}
                <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${bookOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
            </h2>
            {bookOpen && (
            <Card id="book-session-panel" role="region" aria-labelledby="book-session-toggle" className="rounded-none border-0 border-t border-border shadow-none">
              <CardContent className="space-y-4 p-4">
                {freeIntro && (
                  <p className="text-sm font-semibold leading-relaxed text-foreground">
                    {t('myTherapist.freeIntroBanner', 'Your first session with {{name}} is a free intro.', { name: connection.therapistName })}
                  </p>
                )}
                {sessionFee && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t('myTherapist.feeNotice', 'Sessions with {{name}} cost {{fee}}. You pay by card when you send a request, and the payment goes straight to {{name}}.', { name: connection.therapistName, fee: formatSessionFee(sessionFee) })}
                  </p>
                )}
                {sessionFee && approxFee && (
                  <p className="-mt-2 text-[13px] text-muted-foreground">
                    {t('myTherapist.feeApproxShort', 'About {{approx}}', { approx: approxFee })} · <a href={RATES_CREDIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t('myTherapist.ratesCredit', 'Rates by ExchangeRate-API')}</a>
                  </p>
                )}
                {loadingAvailability ? (
                  <div className="flex items-center justify-center py-6">
                    <BrandLoader className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : !openDay ? (
                  <p className="px-1 py-2 text-sm text-muted-foreground">{t('myTherapist.noTimesShort', 'No open times yet. Message {{name}} to find one.', { name: connection.therapistName })}</p>
                ) : (
                  <div className="space-y-4">
                    <div role="group" aria-label={say('Choose a day')} className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
                      {days.map((d) => {
                        const first = d.times[0].start;
                        const picked = d.key === openDay.key;
                        return (
                          <button
                            key={d.key}
                            type="button"
                            aria-pressed={picked}
                            onClick={() => setPickedDay(d.key)}
                            className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                              picked ? 'border-forest bg-forest text-forest-foreground' : 'border-border text-foreground hover:border-forest/50'
                            }`}
                          >
                            {isToday(first) ? say('Today') : format(first, 'EEE d MMM')}
                          </button>
                        );
                      })}
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {openDay.times.map(({ start, state }) => state ? (
                        <p key={start.getTime()} className="flex min-h-12 flex-col items-center justify-center rounded-xl bg-forest/10 text-forest">
                          <span className="text-[15px] font-semibold leading-tight">{format(start, 'HH:mm')}</span>
                          <span className="text-[11.5px] leading-tight">{state === 'booked' ? say('Booked') : say('Requested')}</span>
                        </p>
                      ) : (
                        <button
                          key={start.getTime()}
                          type="button"
                          onClick={() => handleRequestSession(start)}
                          aria-label={`${t('myTherapist.request')} ${isToday(start) ? say('Today') : format(start, 'EEEE d MMMM')} ${format(start, 'HH:mm')}`}
                          className="min-h-12 rounded-xl border border-border text-[15px] font-semibold text-foreground transition-colors hover:border-forest/50 hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {format(start, 'HH:mm')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            )}
            </div>
            </section>
            <AboutMyTherapist therapistUserId={connection.therapistUserId} name={connection.therapistName} />
          </TabsContent>

          {/* Care plan: what the therapist shared, then plans, sharing and receipts */}
          <TabsContent value="care" className="mt-6 space-y-8">
            {(() => {
              const pending = assignments.filter((a) => a.status !== 'completed');
              const done = assignments.filter((a) => a.status === 'completed');
              const label = 'mb-2 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground';
              return (
                <>
                  <section aria-labelledby="between-todo">
                    <h2 id="between-todo" className={label}>{t('myTherapist.fromNameHeading', { name: connection.therapistName, defaultValue: 'From {{name}}' })}</h2>
                    {pending.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center">
                        <BookOpen className="mx-auto mb-2 h-6 w-6 text-muted-foreground" aria-hidden="true" />
                        <p className="text-sm text-muted-foreground">{t('myTherapist.nothingFromName', { name: connection.therapistName, defaultValue: 'Nothing from {{name}} right now.' })}</p>
                      </div>
                    ) : (
                      <ul className="space-y-4">
                        {pending.map((a) => {
                          const startPath = getStartPath(a);
                          const photo = (startPath && momentImageForPath(startPath)) || betweenPhoto;
                          const ext = externalAssignmentUrl(a);
                          return (
                            <li key={a.id} className="overflow-hidden rounded-2xl border border-border bg-card">
                              <div className="relative h-28">
                                <img src={photo} alt="" className="h-full w-full object-cover" loading="lazy" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" aria-hidden="true" />
                                {a.due_date && (
                                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-foreground">
                                    {t('myTherapist.dueOn', { date: format(new Date(a.due_date), 'EEEE'), defaultValue: 'Due {{date}}' })}
                                  </span>
                                )}
                                <h3 className="absolute bottom-3 left-4 right-4 font-sans text-lg font-semibold leading-tight text-white">{a.title}</h3>
                              </div>
                              <div className="space-y-3 p-4">
                                {a.instructions && (
                                  <div className="rounded-xl bg-muted/70 px-3 py-2.5">
                                    <p className="text-xs font-semibold text-muted-foreground">{t('myTherapist.fromName', { name: connection.therapistName, defaultValue: 'From {{name}}' })}</p>
                                    <p className="mt-0.5 text-sm text-foreground">{a.instructions}</p>
                                  </div>
                                )}
                                {ext && (
                                  <a href={ext} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-center gap-1 truncate text-sm text-primary underline underline-offset-4">
                                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" /> <span className="truncate">{ext}</span>
                                  </a>
                                )}
                                <div className="flex gap-2">
                                  {startPath && (
                                    <Button className="h-11 flex-1 rounded-full" onClick={() => (opensExternally(a) ? window.open(ext!, '_blank', 'noopener,noreferrer') : navigate(startPath))}>
                                      {t('myTherapist.start')}
                                    </Button>
                                  )}
                                  <Button variant="outline" className="h-11 flex-1 rounded-full gap-1.5" onClick={() => openCompletionDialog(a)}>
                                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                    {t('myTherapist.markDone', 'Mark done')}
                                  </Button>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>

                  <CarePlanTab
                    connectionId={connection.connectionId}
                    therapistUserId={connection.therapistUserId}
                    therapistName={connection.therapistName}
                    connectedAt={connection.connectedAt}
                    afterPlan={
                  done.length > 0 && (
                    <details className="group rounded-2xl border border-border bg-card">
                      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                        {t('myTherapist.doneCount', 'Done ({{count}})', { count: done.length })}
                        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <ul className="divide-y divide-border border-t border-border">
                        {done.map((a) => (
                          <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground line-through">{a.title}</span>
                            {a.completed_at && <span className="shrink-0 text-xs text-muted-foreground">{format(new Date(a.completed_at), 'd MMM')}</span>}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )
                    }
                    moreFooter={
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-full justify-center text-muted-foreground hover:text-destructive">
                      {t('myTherapist.disconnect')}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('myTherapist.disconnectConfirmTitle', { name: connection.therapistName })}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('myTherapist.disconnectConfirmDesc')}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('myTherapist.keepConnection')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDisconnect}
                        disabled={disconnecting}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {disconnecting ? t('myTherapist.disconnecting') : t('myTherapist.disconnect')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                    }
                  />
                </>
              );
            })()}
          </TabsContent>
        </Tabs>

        </div>
      </main>

      {/* Request session panel */}
      <Sheet open={requestDialogOpen} onOpenChange={setRequestDialogOpen}>
        <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-[28px] bg-background px-5 pt-6">
          <SheetHeader className="text-left">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              {rescheduleOriginalSession ? t('myTherapist.requestPanel.kickerMove', 'Move your session') : t('myTherapist.requestPanel.kicker', 'Request a session')}
            </p>
            <SheetTitle className="font-display text-[26px] font-normal">{t('myTherapist.requestPanel.title', 'Is this time right?')}</SheetTitle>
          </SheetHeader>
          {selectedSlotTime && (() => {
            const st = new Date(selectedSlotTime);
            const en = new Date(st.getTime() + 50 * 60_000);
            return (
              <div className="mt-4 flex items-center gap-3.5 rounded-[22px] bg-forest p-4 text-forest-foreground">
                <div className="flex h-[60px] w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white/10">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] opacity-80">{format(st, 'EEE')}</span>
                  <span className="font-display text-2xl leading-none">{format(st, 'd')}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold">{format(st, 'HH:mm')} – {format(en, 'HH:mm')}</p>
                  <p className="text-[13.5px] opacity-80">{t('myTherapist.requestPanel.meta', '{{month}} · Video · 50 min', { month: format(st, 'MMMM') })}</p>
                </div>
                <button type="button" onClick={() => setRequestDialogOpen(false)} className="shrink-0 text-[13.5px] font-semibold underline underline-offset-2 opacity-90 hover:opacity-100">
                  {t('myTherapist.requestPanel.change', 'Change')}
                </button>
              </div>
            );
          })()}
          <label htmlFor="request-note" className="mt-5 block text-sm font-semibold text-foreground">
            {t('myTherapist.requestPanel.noteLabel', 'Anything to mention?')} <span className="font-normal text-muted-foreground">{t('myTherapist.requestPanel.optional', 'Optional')}</span>
          </label>
          <Textarea
            id="request-note"
            value={requestNote}
            onChange={(e) => setRequestNote(e.target.value)}
            placeholder={t('myTherapist.requestPanel.notePlaceholder', "e.g. I'd like to talk about sleep")}
            rows={3}
            className="mt-2 resize-none rounded-[18px] bg-card text-[14.5px]"
          />
          {usingFreeIntro ? (
            <p className="mt-4 flex items-start gap-2.5 rounded-[18px] border border-card-border bg-card px-4 py-3.5 text-[13.5px] text-foreground">
              <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
              {t('myTherapist.freeIntroNote', 'Your first session with {{name}} is a free intro. Nothing to pay.', { name: connection.therapistName })}
            </p>
          ) : requestFee ? (
            <ul className="mt-4 space-y-2.5 rounded-[18px] border border-card-border bg-card px-4 py-3.5 text-[13.5px] text-foreground">
              <li className="flex items-start gap-2.5">
                <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                <span>{t('myTherapist.payFirst', 'You pay now and {{name}} gets your request.', { name: connection.therapistName })}
                {approxFee && <span className="block text-muted-foreground">{tT('profilePage.feeApprox', { approx: approxFee, defaultValue: 'About {{approx}} in your currency' })}. {say('Paying from another country can cost a little more, because your money is converted. You see the price before you pay.')} <a href={RATES_CREDIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{t('myTherapist.ratesCredit', 'Rates by ExchangeRate-API')}</a></span>}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                {t('myTherapist.refundIfDeclined', "If {{name}} declines, you're refunded straight away. If a booked session is cancelled by {{name}}, or by you at least 24 hours before, you're refunded too.", { name: connection.therapistName })}
              </li>
              {selectedSlotTime && tooSoonToRefund(new Date(selectedSlotTime)) && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  {say("This session starts in less than 24 hours. Once it is accepted, you won't get a refund if you cancel.")}
                </li>
              )}
            </ul>
          ) : (
            <p className="mt-3 text-center text-[13px] text-muted-foreground">
              {t('myTherapist.requestPanel.whatNext', "{{name}} will confirm, and you'll get a notification.", { name: connection.therapistName })}
            </p>
          )}
          <Button onClick={submitSessionRequest} disabled={submittingRequest} className="mt-3 h-[54px] w-full gap-2 rounded-full bg-forest text-base text-forest-foreground hover:bg-forest/90">
            {submittingRequest && <BrandLoader className="h-4 w-4" />}
            {usingFreeIntro
              ? t('myTherapist.sendFreeIntro', 'Send free intro request')
              : requestFee
              ? t('myTherapist.payAndSend', 'Pay {{fee}} and send request', { fee: formatSessionFee(requestFee) })
              : t('myTherapist.requestPanel.send', 'Send request')}
          </Button>
          <button type="button" onClick={() => setRequestDialogOpen(false)} className="mt-3 block w-full text-center text-[14.5px] font-semibold text-muted-foreground hover:text-foreground">
            {t('actions.cancel')}
          </button>
        </SheetContent>
      </Sheet>

      {/* Complete assignment dialog */}
      <Dialog open={completionDialogOpen} onOpenChange={setCompletionDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              {t('myTherapist.completeAssignment')}
            </DialogTitle>
          </DialogHeader>
          {completingAssignment && (
            <p className="text-sm font-medium text-foreground">{completingAssignment.title}</p>
          )}
          <Textarea
            value={completionNotes}
            onChange={(e) => setCompletionNotes(e.target.value)}
            placeholder={t('myTherapist.completionNotePlaceholder')}
            rows={3}
            className="text-sm resize-none"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompletionDialogOpen(false)}>{t('actions.cancel')}</Button>
            <Button onClick={submitCompletion} disabled={submittingCompletion} className="gap-2">
              {submittingCompletion && <BrandLoader className="h-3.5 w-3.5 animate-spin" />}
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t('myTherapist.markComplete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ChatDrawer
        open={chatOpen}
        onOpenChange={setChatOpen}
        therapistClientId={connection.connectionId}
        otherPartyName={connection.therapistName}
      />
    </div>
  );
}
