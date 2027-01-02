import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useState, useEffect } from 'react';
import { useApproxLocalPrice, RATES_CREDIT_URL } from '@/lib/localCurrency';
import { safeHttpUrl } from '@/lib/safeUrl';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, BadgeCheck, Check } from 'lucide-react';
import mistyRiver from '@/assets/auth-misty-river.webp';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSmartBack } from '@/hooks/useSmartBack';
import { RequestConnectionDialog } from '@/components/client/RequestConnectionDialog';
import { PageLoader } from '@/components/ui/page-loader';
import { TherapistReviews } from '@/components/marketplace/TherapistReviews';
import { formatSessionFee } from '@/lib/sessionFee';
import { isTakingClients, type ProfileRow } from '@/components/therapist/profile/profileFields';
import type { DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';
import { LgbtqAffirmingBadge } from '@/components/therapist/LgbtqAffirmingBadge';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import type { ReactNode } from 'react';

function initialsOfName(name: string) {
  return name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]?.toUpperCase()).join('') || '?';
}

function ResponseTimeText({ hours }: { hours?: number | null }) {
  const { t: tr } = useTranslation('therapist');
  if (!hours) return null;
  if (hours <= 2) return <>{tr('profilePage.responseTime.fewHours')}</>;
  if (hours <= 12) return <>{tr('profilePage.responseTime.sameDay')}</>;
  if (hours <= 24) return <>{tr('profilePage.responseTime.within24h')}</>;
  return <>{tr('profilePage.responseTime.withinHours', { hours })}</>;
}

/** One folded part of the profile, so the page opens short and nothing is lost. */
function Fold({ value, title, children }: { value: string; title: string; children: ReactNode }) {
  return (
    <AccordionItem value={value} className="border-border/70">
      <AccordionTrigger className="min-h-16 text-left text-[17px] font-semibold text-foreground hover:no-underline">{title}</AccordionTrigger>
      <AccordionContent className="space-y-5 pb-8 text-[16px] leading-7 text-foreground">{children}</AccordionContent>
    </AccordionItem>
  );
}

/** A small label with words under it; nothing at all when there are no words. */
function Part({ label, children }: { label?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <div className="max-w-[62ch]">
      {label && <p className="text-[14px] leading-6 text-muted-foreground">{label}</p>}
      <div className="whitespace-pre-line">{children}</div>
    </div>
  );
}

/** Lists read as one calm line of words instead of a wall of chips. */
const words = (items?: string[] | null) => Array.from(new Set((items || []).map((s) => s?.trim()).filter(Boolean))).join(', ');

/** The therapist's own saved profile, shaped the way the directory shows it. */
function ownListing(p: ProfileRow): DiscoverableTherapist {
  return {
    ...p,
    id: p.id,
    nickname: p.nickname,
    public_bio: p.public_bio ?? p.therapist_bio,
    public_photo_url: p.public_photo_url ?? p.therapist_avatar_url,
    public_display_name: p.public_display_name ?? p.nickname,
    accreditation_body: p.discoverable_show_accreditation ? p.accreditation_body : null,
    accreditation_number: p.discoverable_show_accreditation ? p.accreditation_number : null,
    public_focus_areas: p.public_focus_areas ?? p.therapist_specialties,
    public_accepting_clients: isTakingClients(p),
    public_years_experience: p.public_years_experience ?? p.years_experience,
    public_country: p.public_country ?? p.country,
  } as DiscoverableTherapist;
}

function IntroVideo({ url }: { url?: string | null }) {
  const { t: tr } = useTranslation('therapist');
  if (!url) return null;
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/);
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg bg-black">
      {yt ? (
        <iframe
          className="h-full w-full"
          src={`https://www.youtube.com/embed/${yt[1]}`}
          title={tr('profilePage.introVideoTitle')}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : vimeo ? (
        <iframe
          className="h-full w-full"
          src={`https://player.vimeo.com/video/${vimeo[1]}`}
          title={tr('profilePage.introVideoTitle')}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video className="h-full w-full" controls src={url} />
      )}
    </div>
  );
}

export default function TherapistProfilePage() {
  const say = useSay();
  usePageMeta(PAGE_META.therapistProfile);
  const { t: tr } = useTranslation('therapist');
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { goBack } = useSmartBack('/therapists');
  const isOwn = !!user && user.id === id;

  const DAY_LABELS: Array<[string, string]> = [
    ['mon', tr('profilePage.dayLabels.mon')], ['tue', tr('profilePage.dayLabels.tue')],
    ['wed', tr('profilePage.dayLabels.wed')], ['thu', tr('profilePage.dayLabels.thu')],
    ['fri', tr('profilePage.dayLabels.fri')], ['sat', tr('profilePage.dayLabels.sat')],
    ['sun', tr('profilePage.dayLabels.sun')],
  ];
  const WIN_LABELS: Array<[string, string]> = [
    ['morning', tr('profilePage.winLabels.morning')], ['afternoon', tr('profilePage.winLabels.afternoon')],
    ['evening', tr('profilePage.winLabels.evening')],
  ];

  const [therapist, setTherapist] = useState<DiscoverableTherapist | null>(null);
  // Missing fees are unknown; amount 0 is an explicit free-session choice.
  const [feeRead, setFeeRead] = useState<{ of: string; fee: { amount: number; currency: string } | null } | null>(null);
  // Undefined while it is being read, or when it could not be: nothing is said about the price then.
  const publicFee = feeRead && feeRead.of === id ? feeRead.fee : undefined;
  useEffect(() => {
    if (!id) return;
    let active = true;
    (supabase as any).rpc('get_public_session_fee', { p_therapist_id: id }).then(({ data, error }: any) => {
      if (!active || error) return;
      const row = Array.isArray(data) ? data[0] : data;
      setFeeRead({ of: id, fee: row ? { amount: Number(row.amount), currency: String(row.currency) } : null });
    });
    return () => { active = false; };
  }, [id]);
  const listedFee = publicFee ?? null;
  const approxFee = useApproxLocalPrice(listedFee);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);
  const [pendingRequestId, setPendingRequestId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [requestDialogOpen, setRequestDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [onWaitlist, setOnWaitlist] = useState(false);
  const [waitlistBusy, setWaitlistBusy] = useState(false);
  const [messaging, setMessaging] = useState<{ allowed: boolean; reason?: string; quiet_hours?: { enabled: boolean; start_time: string; end_time: string; timezone: string } } | null>(null);

  // Connected clients see the live messaging rules the therapist has set.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets stale messaging state when the precondition no longer holds (disconnect/sign-out); the other branch does the async fetch
    if (!user || !id || connectionStatus !== 'active') { setMessaging(null); return; }
    (async () => {
      const { data: tc } = await supabase.from('therapist_clients').select('id')
        .eq('therapist_user_id', id).eq('client_user_id', user.id).eq('status', 'active').maybeSingle();
      if (!tc) return;
      const { data } = await (supabase as any).rpc('client_messaging_status', { p_therapist_client_id: (tc as any).id });
      if (data) setMessaging(data);
    })();
  }, [user, id, connectionStatus]);

  // Everyone sees the therapist's published messaging rules before connecting.
  const [boundaries, setBoundaries] = useState<{ between_session_model?: string | null; review_cadence?: string | null; public_note?: string | null; quiet_hours?: { start_time: string; end_time: string; timezone: string } | null } | null>(null);
  useEffect(() => {
    if (!id) return;
    (supabase as any).rpc('get_therapist_public_boundaries', { p_therapist_id: id })
      .then(({ data }: any) => setBoundaries(data ?? null));
  }, [id]);

  // Profiles are public so therapists can share their link. Visitors who
  // are not signed in are asked to sign in only when they want to connect,
  // and come back to this profile with the request form open.
  const signInToConnect = () => {
    navigate(`/auth?redirect=${encodeURIComponent(`/therapists/${id}?request=1`)}`);
  };

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      const { data, error: listError } = await supabase.rpc('get_discoverable_therapists');
      let match = (data as DiscoverableTherapist[] | null)?.find((t) => t.id === id) || null;
      // A therapist someone is connected to may not be listed in the public
      // directory (not taking new clients, or not listed). Their profile
      // still opens, from the public profile view.
      if (!match && isOwn) {
        const { data: own, error: ownError } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
        if (own) match = ownListing(own as ProfileRow);
        else setLoadFailed(!!ownError);
      } else if (!match) {
        const [{ data: row, error: rowError }, { data: display, error: displayError }, { data: detailsRaw }] = await Promise.all([
          supabase.from('therapist_profiles_public')
            .select('id, nickname, therapist_bio, therapist_avatar_url, therapist_specialties, therapist_modalities, public_session_format, therapist_how_i_work, therapist_verified, free_consultation, lgbtq_affirming, therapist_fees_note, therapist_hourly_rate, therapist_currency')
            .eq('id', id)
            .maybeSingle(),
          (supabase.rpc as any)('get_connected_therapist_display', { p_therapist_user_id: id }).maybeSingle(),
          // What the therapist filled in at sign-up, readable only by a client connected to them.
          supabase.rpc('get_connected_therapist_details', { p_therapist_user_id: id }),
        ]);
        if (!row && !display) setLoadFailed(!!(listError || rowError || displayError));
        const details = (detailsRaw ?? {}) as Record<string, any>;
        // The public view hides therapists not taking new clients, so a
        // connected client falls back to their therapist's connected display.
        if (row || display) {
          const r = (row ?? {}) as Record<string, any>;
          const d = (display ?? {}) as { display_name?: string | null; avatar_url?: string | null; bio?: string | null; modality?: string | null };
          match = {
            id,
            nickname: r.nickname ?? null,
            public_display_name: d.display_name ?? null,
            public_bio: r.therapist_bio ?? d.bio ?? null,
            public_region: details.region ?? null,
            public_modality: r.therapist_modalities?.[0] ?? d.modality ?? null,
            public_languages: details.languages?.length ? details.languages : null,
            public_pronouns: details.pronouns ?? null,
            public_qualifications: details.qualifications?.length ? details.qualifications : null,
            public_years_experience: details.years_experience ?? null,
            therapist_avatar_url: d.avatar_url ?? r.therapist_avatar_url ?? null,
            public_focus_areas: details.focus_areas?.length ? details.focus_areas : r.therapist_specialties ?? null,
            therapist_specialties: r.therapist_specialties ?? null,
            therapist_modalities: r.therapist_modalities ?? null,
            public_session_format: r.public_session_format ?? null,
            therapist_how_i_work: r.therapist_how_i_work ?? details.how_i_work ?? null,
            therapist_verified: r.therapist_verified ?? null,
            free_consultation: r.free_consultation ?? details.free_consultation ?? null,
            treatment_philosophy: details.treatment_philosophy ?? null,
            welcome_message: details.welcome_message ?? null,
            first_session_expectations: details.first_session_expectations ?? null,
            lgbtq_affirming: r.lgbtq_affirming ?? null,
            therapist_fees_note: r.therapist_fees_note ?? null,
            therapist_hourly_rate: r.therapist_hourly_rate ?? null,
            therapist_currency: r.therapist_currency ?? null,
          };
        }
      }
      setTherapist(match);
      setLoading(false);
    })();
  }, [id, attempt, setLoadFailed, isOwn]);

  const refreshConnection = async () => {
    if (!user || !id) return;
    const [{ data: tc }, { data: req }, { data: wl }] = await Promise.all([
      supabase.from('therapist_clients').select('status').eq('therapist_user_id', id)
        .eq('client_user_id', user.id).maybeSingle(),
      supabase.from('client_requests').select('id, status').eq('therapist_user_id', id)
        .eq('client_user_id', user.id).eq('status', 'pending').maybeSingle(),
      (supabase as any).from('therapist_waitlist').select('id').eq('therapist_user_id', id)
        .eq('client_user_id', user.id).eq('status', 'waiting').maybeSingle(),
    ]);
    if (tc?.status === 'active') {
      setConnectionStatus('active');
      setPendingRequestId(null);
    } else if (req) {
      setConnectionStatus('pending');
      setPendingRequestId((req as any).id);
    } else {
      setConnectionStatus(null);
      setPendingRequestId(null);
    }
    setOnWaitlist(!!wl);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited calls resolve, not synchronously in the effect
    refreshConnection();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  // Marketplace cards redirect here with ?request=1 instead of opening the
  // gated dialog inline themselves — single source of truth for the
  // atomic request-with-intake flow rather than duplicating it.
  useEffect(() => {
    if (!loading && user && !isOwn && searchParams.get('request') === '1' && connectionStatus === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing dialog state from the `?request=1` URL param once loading/connectionStatus are known; requestDialogOpen is also user-toggleable (closed via the dialog's own controls), so it can't be purely derived during render
      setRequestDialogOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, connectionStatus, user]);

  const handleJoinWaitlist = async () => {
    if (!user || !id) return;
    setWaitlistBusy(true);
    try {
      const { error } = await (supabase as any)
        .from('therapist_waitlist')
        .insert({ therapist_user_id: id, client_user_id: user.id });
      if (error) throw error;
      setOnWaitlist(true);
      toast({ title: tr('profilePage.toasts.waitlistJoinedTitle'), description: tr('profilePage.toasts.waitlistJoinedDesc') });
    } catch (error: any) {
      toast({ title: tr('profilePage.toasts.errorTitle'), description: error.message || tr('profilePage.toasts.sendFailed'), variant: 'destructive' });
    } finally {
      setWaitlistBusy(false);
    }
  };

  const handleLeaveWaitlist = async () => {
    if (!user || !id) return;
    setWaitlistBusy(true);
    try {
      const { error } = await (supabase as any)
        .from('therapist_waitlist')
        .delete()
        .eq('therapist_user_id', id)
        .eq('client_user_id', user.id)
        .eq('status', 'waiting');
      if (error) throw error;
      setOnWaitlist(false);
      toast({ title: tr('profilePage.toasts.waitlistLeftTitle') });
    } catch (error: any) {
      toast({ title: tr('profilePage.toasts.errorTitle'), description: error.message || tr('profilePage.toasts.sendFailed'), variant: 'destructive' });
    } finally {
      setWaitlistBusy(false);
    }
  };

  const handleCancelRequest = async () => {
    if (!user || !pendingRequestId) return;
    setCancelling(true);
    try {
      const { error } = await supabase
        .from('client_requests')
        .update({ status: 'cancelled' })
        .eq('id', pendingRequestId)
        .eq('client_user_id', user.id);
      if (error) throw error;
      setConnectionStatus(null);
      setPendingRequestId(null);
      toast({ title: tr('profilePage.toasts.cancelledTitle'), description: tr('profilePage.toasts.cancelledDesc') });
    } catch (error: any) {
      toast({ title: tr('profilePage.toasts.errorTitle'), description: error.message || tr('profilePage.toasts.cancelFailed'), variant: 'destructive' });
    } finally {
      setCancelling(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-dvh bg-background p-4">
        <PageLoader variant="cards" />
      </div>
    );
  }

  if (!therapist && loadFailed) {
    return (
      <div className="min-h-dvh bg-background flex flex-col items-center justify-center gap-3 p-6">
        <LoadFailed onRetry={retry} className="w-full max-w-md" />
        <Button variant="outline" onClick={() => navigate('/therapists')}>{tr('profilePage.backToSearch')}</Button>
      </div>
    );
  }

  if (!therapist) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <div className="p-8 text-center">
          <p className="mb-4 text-muted-foreground">{tr('profilePage.notFound')}</p>
          <Button variant="outline" onClick={() => navigate('/therapists')}>{tr('profilePage.backToSearch')}</Button>
        </div>
      </div>
    );
  }

  const t = therapist;
  const displayName = t.public_display_name || t.nickname || tr('profilePage.therapistFallback');
  const firstName = displayName.split(' ')[0];
  const photo = t.public_photo_url || t.therapist_avatar_url;
  const modalities = t.therapist_modalities || [];
  const acceptedCountries = t.accepted_client_countries || [];
  const socialLinks = Object.entries(t.social_links || {})
    .map(([platform, url]) => [platform, safeHttpUrl(url as string)] as const)
    .filter((e): e is readonly [string, string] => !!e[1]);
  const websiteUrl = safeHttpUrl(t.website_url);
  const practiceWebsite = safeHttpUrl(t.practice_website);
  const formatName = (f: string) => (/^in[ _-]?person$/i.test(f) ? tr('profilePage.sessionFormat.inPerson') : /^online$/i.test(f) ? tr('profilePage.sessionFormat.online') : /^(both|hybrid)$/i.test(f) ? tr('profilePage.sessionFormat.both') : f);
  const formats = (t.session_formats?.length ? t.session_formats : t.public_session_format ? [t.public_session_format] : []).map(formatName);
  const accepting = t.public_accepting_clients !== false;
  const location = [t.public_city, t.public_country || t.public_region].filter(Boolean).join(', ');
  const bio = t.public_bio?.trim() || '';
  const line = t.short_bio?.trim() || (bio.length <= 180 ? bio : '');
  const about = bio && bio !== line ? bio : '';
  const expectFirst = t.first_session_expectations || t.public_what_to_expect;
  const ages = t.min_client_age && t.max_client_age
    ? tr('profilePage.clientAgeRangeValue', { min: t.min_client_age, max: t.max_client_age })
    : t.min_client_age ? tr('profilePage.clientAgeMinOnly', { min: t.min_client_age })
      : t.max_client_age ? tr('profilePage.clientAgeMaxOnly', { max: t.max_client_age }) : null;

  const facts: { value: string; label: string }[] = [];
  if (listedFee?.amount) facts.push({ value: formatSessionFee(listedFee), label: t.session_length_minutes ? tr('profilePage.minutesValue', { minutes: t.session_length_minutes }) : tr('profilePage.perSession') });
  else if (publicFee !== undefined) facts.push({ value: listedFee?.amount === 0 ? say('Sessions are now free to book') : say('Ask about fees'), label: tr('profilePage.perSession') });
  if (t.public_years_experience) facts.push({ value: tr('therapistProfileView.yearsShort', { count: t.public_years_experience }), label: tr('profilePage.experience') });
  if (t.accreditation_body) facts.push({ value: t.accreditation_body, label: say('registered') });

  /* ---- how messaging works with this therapist ---- */
  const model: Record<string, string> = {
    pre_session_only: say('Messages are read before your next session.'),
    reviews_summaries: say('They review summaries of your activity between sessions.'),
    occasional: say('They reply to messages occasionally between sessions.'),
    per_client: say('They agree how messaging works with each client.'),
  };
  const cadence: Record<string, string> = {
    before_appointments: say('Messages are checked before appointments.'),
    weekly: say('Messages are checked once a week.'),
    on_demand: say('Messages are checked as they arrive, within working hours.'),
    never: say('Messages are not reviewed between sessions.'),
  };
  const quiet = messaging ? (messaging.quiet_hours?.enabled ? messaging.quiet_hours : null) : boundaries?.quiet_hours;
  const messageLines = [
    messaging && (messaging.allowed
      ? say('You can message this therapist right now.')
      : messaging.reason === 'quiet_hours'
        ? say('It is currently their quiet hours, so messages are paused.')
        : say('Messaging is currently switched off for your connection.')),
    boundaries?.between_session_model && model[boundaries.between_session_model],
    boundaries?.review_cadence && cadence[boundaries.review_cadence],
    quiet && say('Quiet hours: {{start_time}}–{{end_time}} ({{timezone}}).', { start_time: quiet.start_time, end_time: quiet.end_time, timezone: quiet.timezone }),
    boundaries?.public_note,
  ].filter(Boolean) as string[];
  if (!messageLines.length) messageLines.push(say("Once you're connected, you can message this therapist between sessions."));

  const wide = 'h-[52px] w-full rounded-full text-[16px] font-semibold';
  const note = 'mt-3 text-center text-[14px] leading-6 text-muted-foreground';
  const action = isOwn ? (
    <p className="rounded-3xl bg-sage-pale px-5 py-4 text-center text-[15px] text-forest">{say('This is how clients see you.')}</p>
  ) : connectionStatus === 'active' ? (
    <>
      <Button className={wide} onClick={() => navigate(`/my-therapist?therapist=${id}&chat=1`)}>{tr('profilePage.request.openChat')}</Button>
      <p className={note}>{tr('profilePage.request.connectedWith', { name: displayName })}</p>
    </>
  ) : connectionStatus === 'pending' ? (
    <>
      <p className="rounded-3xl bg-sage-pale px-5 py-4 text-center text-[15px] text-forest">{tr('profilePage.request.pending')}</p>
      <Button variant="ghost" className="mt-2 h-11 w-full rounded-full" onClick={handleCancelRequest} disabled={cancelling || !pendingRequestId}>
        {cancelling ? tr('profilePage.request.cancelling') : tr('profilePage.request.cancelRequest')}
      </Button>
    </>
  ) : accepting ? (
    <>
      <Button className={wide} onClick={() => (user ? setRequestDialogOpen(true) : signInToConnect())}>{say('Ask to connect')}</Button>
      {t.free_consultation && <p className={note}>{say('The first conversation is free')}</p>}
    </>
  ) : onWaitlist ? (
    <>
      <p className="rounded-3xl bg-sage-pale px-5 py-4 text-center text-[15px] text-forest">{tr('profilePage.request.onWaitlist')}</p>
      <Button variant="ghost" className="mt-2 h-11 w-full rounded-full" onClick={handleLeaveWaitlist} disabled={waitlistBusy}>{tr('profilePage.request.leaveWaitlist')}</Button>
    </>
  ) : (
    <>
      <Button className={wide} onClick={() => (user ? handleJoinWaitlist() : signInToConnect())} disabled={waitlistBusy}>{tr('profilePage.request.joinWaitlist')}</Button>
      <p className={note}>{tr('profilePage.request.notAccepting')}</p>
    </>
  );

  const site = (url: string, label: string) => (
    <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold capitalize text-forest underline-offset-4 hover:underline">{label}</a>
  );
  const hasAbout = !!about || t.intro_video_url || websiteUrl;
  const hasHow = t.therapist_how_i_work || modalities.length > 0 || !!t.public_style_descriptors?.length || t.welcome_message || t.treatment_philosophy || expectFirst || !!t.therapy_types?.length;
  const focus = words(t.public_focus_areas || t.therapist_specialties);
  const hasHelp = focus || !!t.public_client_types?.length || t.who_i_work_with || !!t.public_good_fit_if?.length || ages || !!t.cultural_expertise?.length || t.faith_based || t.lgbtq_affirming;
  const hasTraining = t.accreditation_body || t.years_licensed || t.education_details || !!t.public_qualifications?.length || !!t.professional_memberships?.length || t.additional_certifications || t.awards || t.publications || practiceWebsite || socialLinks.length > 0;
  const windows = DAY_LABELS
    .map(([day, dayLabel]) => [dayLabel, WIN_LABELS.filter(([w]) => (t.availability_windows?.[day] || []).includes(w)).map(([, l]) => l).join(', ')])
    .filter(([, when]) => when);

  return (
    <div className="flex min-h-dvh flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-1 flex-col">
        <main className="w-full flex-1 md:px-8 md:pt-6">
          <div>
          {/* Two levels in: wide-screen frames stretch a main's first level edge to edge. */}
          <div className="mx-auto w-full max-w-2xl">
          <div className="on-photo relative h-[180px] overflow-hidden md:h-[220px] md:rounded-3xl">
            <img src={t.profile_banner_url || mistyRiver} alt="" width={1200} height={600} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            {/* Phones only: on tablets and computers the shell's top bar has the one Back. */}
            <button type="button" onClick={() => goBack()} aria-label={tr('profilePage.back')}
              className="absolute left-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-card/90 text-foreground md:hidden">
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="px-6 pb-14 md:px-4">
            <div className="relative -mt-[54px] h-[108px] w-[108px] overflow-hidden rounded-full border-4 border-background bg-sage-pale">
              <TherapistPhotoImg
                src={photo}
                alt={displayName}
                width={108}
                height={108}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                fallback={<span aria-hidden="true" className="flex h-full w-full items-center justify-center font-display text-[34px] text-forest">{initialsOfName(displayName)}</span>}
              />
            </div>

            <h1 className="mt-4 font-display text-[34px] leading-tight tracking-tight text-foreground">{displayName}</h1>
            <p className="mt-1.5 text-[16px] leading-6 text-muted-foreground">
              {[t.professional_title || modalities[0] || t.public_modality, formats.join(', '), location].filter(Boolean).join(' · ')}
            </p>
            {t.therapist_verified && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-forest"><BadgeCheck className="h-4 w-4" aria-hidden="true" />{tr('profilePage.verifiedByTheralink')}</p>
            )}
            {line && <p className="mt-5 whitespace-pre-line text-[17px] leading-7 text-foreground">{line}</p>}

            {facts.length > 0 && (
              <dl className="mt-7 flex gap-7 border-y border-border/70 py-5">
                {facts.map((f) => (
                  <div key={f.label} className="flex min-w-0 flex-col-reverse">
                    <dt className="text-[14px] text-muted-foreground">{f.label}</dt>
                    <dd className={`font-display leading-tight text-foreground ${f.value.length > 12 ? 'text-[16px]' : 'text-[22px]'}`}>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {approxFee && (
              <p className="mt-3 text-[14px] text-muted-foreground">
                {tr('profilePage.feeApprox', { approx: approxFee, defaultValue: 'About {{approx}} in your currency' })}{' · '}
                <a href={RATES_CREDIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{tr('profilePage.ratesCredit', { defaultValue: 'Rates by ExchangeRate-API' })}</a>
              </p>
            )}

            <div className="mt-7">{action}</div>

            <h2 className="sr-only">{tr('profilePage.aboutName', { firstName: displayName })}</h2>
            <Accordion type="multiple" className="mt-9 border-t border-border/70">
              {hasAbout && (
                <Fold value="about" title={tr('profilePage.aboutName', { firstName })}>
                  <Part>{about}</Part>
                  <IntroVideo url={t.intro_video_url} />
                  {websiteUrl && site(websiteUrl, tr('profilePage.visitPersonalWebsite'))}
                </Fold>
              )}
              {hasHow && (
                <Fold value="how" title={tr('profilePage.howIWork')}>
                  <Part>{t.therapist_how_i_work}</Part>
                  <Part label={tr('therapistProfileView.fields.welcomeMessage')}>{t.welcome_message}</Part>
                  <Part label={tr('profilePage.firstSessionExpectationsLabel')}>{expectFirst}</Part>
                  <Part label={tr('profilePage.whatToExpect')}>{t.public_what_to_expect !== expectFirst && t.public_what_to_expect}</Part>
                  <Part label={tr('profilePage.treatmentPhilosophyLabel')}>{t.treatment_philosophy}</Part>
                  <Part label={tr('profilePage.approachesIDrawOn')}>{words(modalities)}</Part>
                  <Part label={tr('profilePage.therapyTypes')}>{words(t.therapy_types)}</Part>
                  <Part label={tr('profilePage.myStyle')}>{words(t.public_style_descriptors)}</Part>
                </Fold>
              )}
              {hasHelp && (
                <Fold value="help" title={tr('profilePage.areasICanHelpWith')}>
                  <Part>{focus}</Part>
                  <Part label={tr('profilePage.whoIWorkWith')}>{[words(t.public_client_types), t.who_i_work_with?.trim(), ages].filter(Boolean).join('\n')}</Part>
                  {!!t.public_good_fit_if?.length && (
                    <div>
                      <p className="text-[14px] leading-6 text-muted-foreground">{tr('profilePage.goodFitIf')}</p>
                      <ul className="mt-1 space-y-2">
                        {t.public_good_fit_if.map((fit) => (
                          <li key={fit} className="flex items-start gap-2.5"><Check className="mt-1.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" /><span>{fit}</span></li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <Part label={tr('profilePage.culturalExpertise')}>{words(t.cultural_expertise)}</Part>
                  <Part>{t.faith_based && tr('profilePage.faithBasedPractice')}</Part>
                  {t.lgbtq_affirming && <LgbtqAffirmingBadge />}
                </Fold>
              )}
              {hasTraining && (
                <Fold value="training" title={say('Training and registration')}>
                  <Part label={tr('profilePage.accreditationBody')}>{[t.accreditation_body, t.accreditation_number].filter(Boolean).join(' · ')}</Part>
                  <Part label={tr('profilePage.yearsLicensedLabel')}>{t.years_licensed}</Part>
                  <Part>{t.education_details}</Part>
                  <Part label={tr('profilePage.qualifications')}>{(t.public_qualifications || []).join('\n')}</Part>
                  <Part label={tr('profilePage.professionalMemberships')}>{words(t.professional_memberships)}</Part>
                  <Part label={tr('profilePage.additionalCertifications')}>{t.additional_certifications}</Part>
                  <Part label={tr('profilePage.awardsLabel')}>{t.awards}</Part>
                  <Part label={tr('profilePage.publicationsLabel')}>{t.publications}</Part>
                  {(practiceWebsite || socialLinks.length > 0) && (
                    <div className="flex flex-wrap gap-x-6">
                      {practiceWebsite && site(practiceWebsite, tr('profilePage.visitPracticeWebsite'))}
                      {socialLinks.map(([platform, url]) => site(url, platform))}
                    </div>
                  )}
                </Fold>
              )}
              <Fold value="sessions" title={say('Sessions and messages')}>
                <Part label={tr('profilePage.weeklyAvailability')}>{windows.map(([d, when]) => `${d}: ${when}`).join('\n')}</Part>
                <Part>{t.evening_weekend_availability && tr('profilePage.eveningWeekendAvailability')}</Part>
                <Part label={tr('profilePage.timeZone')}>{t.timezone}</Part>
                <Part label={tr('profilePage.languages')}>{words(t.public_languages)}</Part>
                <Part label={tr('profilePage.clientLocationsAccepted')}>{[acceptedCountries.join(', '), t.client_location_note?.trim()].filter(Boolean).join('\n')}</Part>
                <Part>{t.therapist_fees_note}</Part>
                <Part label={tr('profilePage.slidingScale')}>{t.sliding_scale_note || (t.sliding_scale && tr('profilePage.availableOnRequest'))}</Part>
                <Part label={tr('profilePage.insuranceAccepted')}>{words(t.insurance_accepted)}</Part>
                <Part label={tr('therapistProfileView.fields.cancellationPolicy')}>{t.cancellation_policy}</Part>
                <Part label={tr('therapistProfileView.fields.accessibilityNotes')}>{t.accessibility_notes}</Part>
                <Part label={say('Messaging between sessions')}>{messageLines.join('\n')}</Part>
                <Part>{t.response_time_hours ? <ResponseTimeText hours={t.response_time_hours} /> : t.avg_response_time_label}</Part>
                <p className="text-[14px] leading-6 text-muted-foreground">{say("Messages aren't for emergencies. Use Get help if you need support now.")}</p>
              </Fold>
              <Fold value="reviews" title={tr('therapistReviews.reviews')}>
                <TherapistReviews therapistId={t.id} />
              </Fold>
            </Accordion>
          </div>
          </div>
          </div>
        </main>
      </DesktopShell>

      <MobileBottomNav />

      {id && !isOwn && (
        <RequestConnectionDialog
          open={requestDialogOpen}
          onOpenChange={setRequestDialogOpen}
          therapistUserId={id}
          therapistName={displayName}
          onSubmitted={() => void refreshConnection()}
        />
      )}
    </div>
  );
}
