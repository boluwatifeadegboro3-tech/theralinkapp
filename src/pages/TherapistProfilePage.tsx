import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useState, useEffect } from 'react';
import { useApproxLocalPrice, RATES_CREDIT_URL } from '@/lib/localCurrency';
import { safeHttpUrl } from '@/lib/safeUrl';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, Clock, Send, Globe, MapPin, Award, Users, MessageSquare, CalendarDays, Languages as LanguagesIcon, PlayCircle, Heart, GraduationCap, X, BookOpen, BellRing, BellOff } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RequestConnectionDialog } from '@/components/client/RequestConnectionDialog';
import { PageLoader } from '@/components/ui/page-loader';
import { TherapistReviews } from '@/components/marketplace/TherapistReviews';
import { formatRate } from '@/lib/currencyUtils';
import type { DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';
import { LgbtqAffirmingBadge } from '@/components/therapist/LgbtqAffirmingBadge';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';

// Same palette/hash as the directory card avatar
// so a therapist's initials circle is the same color on both surfaces.
const AVATAR_COLORS = ['#7ec8a4', '#a4b8c4', '#c4a4b8', '#c4b8a4', '#a4c4b0', '#b8a4c4'];
function avatarColorFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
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

function SectionCard({ title, icon: Icon, children }: any) {
  return (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="p-5 sm:p-6 space-y-3">
        <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
          {Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
          {title}
        </h2>
        {children}
      </CardContent>
    </Card>
  );
}

const TAG_LIMIT = 8;

function TagRow({ items, variant = 'secondary' }: { items?: string[] | null; variant?: 'secondary' | 'outline' | 'default' }) {
  const say = useSay();
  const [expanded, setExpanded] = useState(false);
  // Long onboarding lists are de-duplicated, sorted and collapsed so the
  // profile reads as a tidy list rather than a wall of chips.
  const clean = Array.from(new Set((items || []).map((s) => s?.trim()).filter(Boolean) as string[]))
    .sort((a, b) => a.localeCompare(b));
  if (clean.length === 0) return null;
  const visible = expanded ? clean : clean.slice(0, TAG_LIMIT);
  const hidden = clean.length - visible.length;
  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {visible.map((it) => (
          <Badge key={it} variant={variant} className="rounded-md font-normal justify-start whitespace-normal text-left py-1">
            {it}
          </Badge>
        ))}
      </div>
      {clean.length > TAG_LIMIT && (
        <button type="button" onClick={() => setExpanded((v) => !v)}
          className="mt-2 text-xs font-medium text-primary hover:underline">
          {expanded ? say('Show fewer') : say('Show all {{number}} ({{hidden}} more)', { number: clean.length, hidden })}
        </button>
      )}
    </div>
  );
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
  const listedFee = therapist && (therapist.therapist_hourly_rate || therapist.session_fee_min)
    ? { amount: Number(therapist.therapist_hourly_rate || therapist.session_fee_min), currency: therapist.therapist_currency || 'gbp' }
    : null;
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
      if (!match) {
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
  }, [id, attempt, setLoadFailed]);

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
    if (!loading && user && searchParams.get('request') === '1' && connectionStatus === null) {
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
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">{tr('profilePage.notFound')}</p>
            <Button variant="outline" onClick={() => navigate('/therapists')}>{tr('profilePage.backToSearch')}</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const t = therapist;
  const displayName = t.public_display_name || t.nickname || tr('profilePage.therapistFallback');
  const photo = t.public_photo_url || t.therapist_avatar_url;
  const focusAreas = t.public_focus_areas || t.therapist_specialties || [];
  const modalities = t.therapist_modalities || [];
  const languages = t.public_languages || [];
  const clientTypes = t.public_client_types || [];
  const styleWords = t.public_style_descriptors || [];
  const goodFit = t.public_good_fit_if || [];
  const qualifications = t.public_qualifications || [];
  const therapyTypes = t.therapy_types || [];
  const acceptedCountries = t.accepted_client_countries || [];
  const socialLinkEntries = Object.entries(t.social_links || {})
    .map(([platform, url]) => [platform, safeHttpUrl(url as string)] as const)
    .filter((e): e is readonly [string, string] => !!e[1]);
  const websiteUrl = safeHttpUrl(t.website_url);
  const practiceWebsite = safeHttpUrl(t.practice_website);
  const insuranceAccepted = t.insurance_accepted || [];
  const sessionFormats = t.session_formats || (t.public_session_format ? [
    t.public_session_format === 'in_person' ? tr('profilePage.sessionFormat.inPerson')
      : t.public_session_format === 'online' ? tr('profilePage.sessionFormat.online')
      : tr('profilePage.sessionFormat.both')
  ] : []);
  const accepting = t.public_accepting_clients !== false;
  const location = [t.public_city, t.public_country || t.public_region].filter(Boolean).join(', ');

  const RequestBlock = (
    <Card className="border-border/70 shadow-sm">
      <CardContent className="p-5 sm:p-6">
        {connectionStatus === 'active' ? (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-success">
              <Check className="w-5 h-5" />
              <span className="text-sm">{tr('profilePage.request.connectedWith', { name: displayName })}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/my-therapist?therapist=${id}&chat=1`)}
            >
              {tr('profilePage.request.openChat')}
            </Button>
          </div>
        ) : connectionStatus === 'pending' ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-warning">
              <Clock className="w-5 h-5" />
              <span className="text-sm">{tr('profilePage.request.pending')}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleCancelRequest}
              disabled={cancelling || !pendingRequestId}
            >
              <X className="w-4 h-4 mr-1.5" />
              {cancelling ? tr('profilePage.request.cancelling') : tr('profilePage.request.cancelRequest')}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">{tr('profilePage.request.title')}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {tr('profilePage.request.description')}
              </p>
            </div>
            <Button
              variant="hero"
              className="w-full"
              onClick={() => (user ? setRequestDialogOpen(true) : signInToConnect())}
              disabled={!accepting}
            >
              {tr('profilePage.request.requestConnection')}
              <Send className="w-4 h-4 ml-2" />
            </Button>
            {!accepting && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground text-center">
                  {tr('profilePage.request.notAccepting')}
                </p>
                {onWaitlist ? (
                  <div className="space-y-1.5">
                    <p className="text-xs text-center text-foreground font-medium flex items-center justify-center gap-1.5">
                      <BellRing className="w-3.5 h-3.5 text-primary" />
                      {tr('profilePage.request.onWaitlist')}
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={handleLeaveWaitlist}
                      disabled={waitlistBusy}
                    >
                      <BellOff className="w-4 h-4 mr-1.5" />
                      {tr('profilePage.request.leaveWaitlist')}
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => (user ? handleJoinWaitlist() : signInToConnect())}
                    disabled={waitlistBusy}
                  >
                    <BellRing className="w-4 h-4 mr-1.5" />
                    {tr('profilePage.request.joinWaitlist')}
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-dvh flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      {/* Phones only: on tablets and computers the shell's top bar has the one Back. */}
      <header className="border-b border-border bg-card/60 backdrop-blur-sm sticky top-0 z-40 md:hidden">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span className="text-base font-bold text-foreground">Theralink</span>
          </Link>
          <Button variant="ghost" size="sm" onClick={() => navigate('/therapists')}>
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            {tr('profilePage.back')}
          </Button>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          {/* MAIN COLUMN */}
          <div className="space-y-5">
            {/* HERO */}
            <Card className="overflow-hidden border-border/70 shadow-sm">
              {t.profile_banner_url && (
                <img
                  src={t.profile_banner_url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-32 sm:h-40 object-cover"
                />
              )}
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-start gap-4 sm:gap-5">
                  {photo ? (
                    <img
                      src={photo}
                      alt={displayName}
                      width={112}
                      height={112}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover shrink-0 ring-1 ring-border"
                    />
                  ) : (
                    <div
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shrink-0 text-cream font-semibold text-4xl"
                      style={{ background: avatarColorFor(t.id), fontFamily: "var(--font-display)" }}
                    >
                      {initialsOfName(displayName)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 flex-wrap">
                      <h1 className="text-2xl font-bold text-foreground leading-tight">{displayName}</h1>
                      {t.public_pronouns && (
                        <span className="text-sm text-muted-foreground self-end mb-0.5">{t.public_pronouns}</span>
                      )}
                      {t.therapist_verified && (
                        <Badge className="bg-success text-success-foreground gap-1 mt-1">
                          <Check className="h-3 w-3" /> {tr('profilePage.verifiedBadge')}
                        </Badge>
                      )}
                      {t.lgbtq_affirming && <LgbtqAffirmingBadge className="mt-1" />}
                    </div>
                    {t.professional_title && (
                      <p className="text-sm text-muted-foreground mt-1">{t.professional_title}</p>
                    )}
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                      {t.public_years_experience ? (
                        <span className="inline-flex items-center gap-1"><Award className="h-3.5 w-3.5" /> {tr('profilePage.yearsExperience', { years: t.public_years_experience })}</span>
                      ) : null}
                      {location && (
                        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {location}</span>
                      )}
                      {t.public_modality && (
                        <span className="inline-flex items-center gap-1"><TheralinkMark className="h-3.5 w-3.5" /> {t.public_modality}</span>
                      )}
                      {acceptedCountries.length > 0 && (
                        <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {tr('profilePage.worksWithClientsIn', { list: acceptedCountries.slice(0, 2).join(', ') + (acceptedCountries.length > 2 ? ` +${acceptedCountries.length - 2}` : '') })}</span>
                      )}
                      {languages.length > 0 && (
                        <span className="inline-flex items-center gap-1"><LanguagesIcon className="h-3.5 w-3.5" /> {languages.join(', ')}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <Badge
                    variant={accepting ? 'default' : 'secondary'}
                    className={accepting ? 'bg-success text-success-foreground' : ''}
                  >
                    {accepting ? tr('profilePage.accepting') : tr('profilePage.notCurrentlyAccepting')}
                  </Badge>
                  {t.sliding_scale && (
                    <Badge variant="outline">{tr('profilePage.slidingScale')}</Badge>
                  )}
                  {sessionFormats.map((f) => (
                    <Badge key={f} variant="outline" className="gap-1">
                      {/(online|remote|virtual)/i.test(f) ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                      {f}
                    </Badge>
                  ))}
                </div>
                {websiteUrl && (
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm text-primary underline-offset-4 hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> {tr('profilePage.visitPersonalWebsite')}
                  </a>
                )}
              </CardContent>
            </Card>

            {/* 2. ABOUT */}
            {(t.short_bio || t.public_bio || t.intro_video_url) && (
              <SectionCard title={tr('profilePage.aboutName', { firstName: displayName.split(' ')[0] })} icon={Heart}>
                {t.short_bio && (
                  <p className="text-sm font-medium text-foreground whitespace-pre-line leading-relaxed max-w-[65ch]">
                    {t.short_bio}
                  </p>
                )}
                {t.public_bio && (
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed max-w-[65ch]">
                    {t.public_bio}
                  </p>
                )}
                {t.intro_video_url && (
                  <div className="pt-2">
                    <div className="text-xs text-muted-foreground mb-2 inline-flex items-center gap-1.5">
                      <PlayCircle className="h-3.5 w-3.5 text-primary" /> {tr('profilePage.shortIntroduction')}
                    </div>
                    <IntroVideo url={t.intro_video_url} />
                  </div>
                )}
              </SectionCard>
            )}

            {/* 3. AREAS I CAN HELP WITH */}
            {(focusAreas.length > 0 || clientTypes.length > 0 || goodFit.length > 0 || t.who_i_work_with || t.min_client_age || t.max_client_age || t.faith_based || (t.cultural_expertise && t.cultural_expertise.length > 0)) && (
              <SectionCard title={tr('profilePage.areasICanHelpWith')} icon={TheralinkMark}>
                <TagRow items={focusAreas} variant="secondary" />
                {clientTypes.length > 0 && (
                  <div className="pt-1">
                    <div className="text-xs text-muted-foreground mb-1.5 inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> {tr('profilePage.whoIWorkWith')}
                    </div>
                    <TagRow items={clientTypes} variant="outline" />
                  </div>
                )}
                {t.who_i_work_with && (
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed pt-1">
                    {t.who_i_work_with}
                  </p>
                )}
                {(t.min_client_age || t.max_client_age) && (
                  <p className="text-sm text-muted-foreground pt-1">
                    <span className="font-medium text-foreground">{tr('profilePage.clientAgeRangeLabel')} </span>
                    {t.min_client_age && t.max_client_age
                      ? tr('profilePage.clientAgeRangeValue', { min: t.min_client_age, max: t.max_client_age })
                      : t.min_client_age
                        ? tr('profilePage.clientAgeMinOnly', { min: t.min_client_age })
                        : tr('profilePage.clientAgeMaxOnly', { max: t.max_client_age })}
                  </p>
                )}
                {t.cultural_expertise && t.cultural_expertise.length > 0 && (
                  <div className="pt-2">
                    <div className="text-xs text-muted-foreground mb-1.5">{tr('profilePage.culturalExpertise')}</div>
                    <TagRow items={t.cultural_expertise} variant="outline" />
                  </div>
                )}
                {t.faith_based && (
                  <Badge variant="outline" className="gap-1 mt-1">
                    <Heart className="h-3 w-3" /> {tr('profilePage.faithBasedPractice')}
                  </Badge>
                )}
                {goodFit.length > 0 && (
                  <div className="pt-2">
                    <div className="text-xs text-muted-foreground mb-1.5">{tr('profilePage.goodFitIf')}</div>
                    <ul className="space-y-2">
                      {goodFit.map((line) => (
                        <li key={line} className="text-sm text-foreground flex items-start gap-2">
                          <Check className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </SectionCard>
            )}

            {/* 4. HOW I WORK */}
            {(t.therapist_how_i_work || modalities.length > 0 || styleWords.length > 0 || t.public_what_to_expect) && (
              <SectionCard title={tr('profilePage.howIWork')} icon={MessageSquare}>
                {t.therapist_how_i_work && (
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed max-w-[65ch]">
                    {t.therapist_how_i_work}
                  </p>
                )}
                {modalities.length > 0 && (
                  <div className="pt-1">
                    <div className="text-xs text-muted-foreground mb-1.5">{tr('profilePage.approachesIDrawOn')}</div>
                    <TagRow items={modalities} variant="outline" />
                  </div>
                )}
                {styleWords.length > 0 && (
                  <div className="pt-1">
                    <div className="text-xs text-muted-foreground mb-1.5">{tr('profilePage.myStyle')}</div>
                    <TagRow items={styleWords} variant="secondary" />
                  </div>
                )}
                {t.public_what_to_expect && (
                  <div className="rounded-lg border-l-2 border-primary bg-muted/40 px-4 py-3 mt-2">
                    <div className="text-xs font-medium text-foreground mb-1">{tr('profilePage.whatToExpect')}</div>
                    <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">
                      {t.public_what_to_expect}
                    </p>
                  </div>
                )}
              </SectionCard>
            )}

            {/* 4b. GETTING STARTED — only the answers the therapist has given; empty ones are left out */}
            {(() => {
              const gettingStarted = [
                { label: 'A welcome from me', value: t.welcome_message, quote: true },
                { label: tr('profilePage.firstSessionExpectationsLabel'), value: t.first_session_expectations || t.public_what_to_expect, quote: false },
                { label: tr('profilePage.treatmentPhilosophyLabel'), value: t.treatment_philosophy || t.therapist_how_i_work, quote: false },
              ].filter((item) => !!item.value?.trim());
              if (gettingStarted.length === 0) return null;
              return (
                <SectionCard title={tr('profilePage.gettingStarted')} icon={BookOpen}>
                  {gettingStarted.map(({ label, value, quote }) => (
                    <div key={label} className="rounded-lg border border-border bg-muted/30 px-4 py-3">
                      <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1.5">{label}</div>
                      <p className={`text-sm text-foreground whitespace-pre-line leading-relaxed max-w-[65ch] ${quote ? 'italic' : ''}`}>
                        {quote ? `"${value}"` : value}
                      </p>
                    </div>
                  ))}
                </SectionCard>
              );
            })()}

            {/* 4c. MESSAGING & BOUNDARIES */}
            <SectionCard title={say('Messaging between sessions')} icon={MessageSquare}>
              {messaging ? (
                <div className="space-y-2 text-sm">
                  <p className="text-foreground">
                    {messaging.allowed
                      ? say('You can message this therapist right now.')
                      : messaging.reason === 'quiet_hours'
                        ? say('It is currently their quiet hours, so messages are paused.')
                        : say('Messaging is currently switched off for your connection.')}
                  </p>
                  {messaging.quiet_hours?.enabled && (
                    <p className="text-muted-foreground">
                      {say("Quiet hours: {{start_time}}–{{end_time}} ({{timezone}}). Messages can't be sent during this time.", { start_time: messaging.quiet_hours.start_time, end_time: messaging.quiet_hours.end_time, timezone: messaging.quiet_hours.timezone })}
                    </p>
                  )}
                </div>
              ) : null}
              {(() => {
                const model: Record<string, string> = {
                  pre_session_only: 'Messages are read before your next session.',
                  reviews_summaries: 'They review summaries of your activity between sessions.',
                  occasional: 'They reply to messages occasionally between sessions.',
                  per_client: 'They agree how messaging works with each client.',
                };
                const cadence: Record<string, string> = {
                  before_appointments: 'Messages are checked before appointments.',
                  weekly: 'Messages are checked once a week.',
                  on_demand: 'Messages are checked as they arrive, within working hours.',
                  never: 'Messages are not reviewed between sessions.',
                };
                const lines = [
                  boundaries?.between_session_model && model[boundaries.between_session_model],
                  boundaries?.review_cadence && cadence[boundaries.review_cadence],
                  !messaging && boundaries?.quiet_hours && say('Quiet hours: {{start_time}}–{{end_time}} ({{timezone}}).', { start_time: boundaries.quiet_hours.start_time, end_time: boundaries.quiet_hours.end_time, timezone: boundaries.quiet_hours.timezone }),
                ].filter(Boolean) as string[];
                return (
                  <div className={`space-y-2 text-sm ${messaging ? 'mt-3' : ''}`}>
                    {lines.map((l) => <p key={l} className="text-foreground">{l}</p>)}
                    {boundaries?.public_note && <p className="text-muted-foreground">{boundaries.public_note}</p>}
                    {!messaging && lines.length === 0 && (
                      <p className="text-muted-foreground">{say("Once you're connected, you can message this therapist between sessions.")}</p>
                    )}
                    <p className="text-xs text-muted-foreground">{say("Messages aren't for emergencies. Use Get help if you need support now.")}</p>
                  </div>
                );
              })()}
            </SectionCard>

            {/* 5. PRACTICAL INFORMATION (moved up: fee/format/availability matter more for a client deciding than credentials/awards, below) */}
            <SectionCard title={tr('profilePage.practicalInformation')} icon={CalendarDays}>
              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                {t.session_fee_min || t.session_fee_max ? (
                  <div>
                    <span className="text-muted-foreground">{tr('profilePage.feeRangeLabel')}</span>
                    <div className="font-medium text-primary">
                      {t.session_fee_min && t.session_fee_max
                        ? `${formatRate(t.session_fee_min, t.therapist_currency ?? undefined)} – ${formatRate(t.session_fee_max, t.therapist_currency ?? undefined)}`
                        : formatRate((t.session_fee_min || t.session_fee_max) ?? 0, t.therapist_currency ?? undefined)}
                      {' '}<span className="text-xs font-normal text-muted-foreground">{tr('profilePage.perSession')}</span>
                    </div>
                    {approxFee && <div className="text-xs text-muted-foreground">{tr('profilePage.feeApproxFrom', { approx: approxFee, defaultValue: 'From about {{approx}} in your currency' })} · <a href={RATES_CREDIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{tr('profilePage.ratesCredit', { defaultValue: 'Rates by ExchangeRate-API' })}</a></div>}
                  </div>
                ) : t.therapist_hourly_rate ? (
                  <div>
                    <span className="text-muted-foreground">{tr('profilePage.fee')}</span>
                    <div className="font-medium text-primary">
                      {formatRate(t.therapist_hourly_rate, t.therapist_currency ?? undefined)} <span className="text-xs font-normal text-muted-foreground">{tr('profilePage.perSession')}</span>
                    </div>
                    {approxFee && <div className="text-xs text-muted-foreground">{tr('profilePage.feeApprox', { approx: approxFee, defaultValue: 'About {{approx}} in your currency' })} · <a href={RATES_CREDIT_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{tr('profilePage.ratesCredit', { defaultValue: 'Rates by ExchangeRate-API' })}</a></div>}
                  </div>
                ) : null}
                {t.session_length_minutes ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.sessionLength')}</span><div className="font-medium">{tr('profilePage.minutesValue', { minutes: t.session_length_minutes })}</div></div>
                ) : null}
                {sessionFormats.length > 0 ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.formats')}</span><div className="font-medium">{sessionFormats.join(', ')}</div></div>
                ) : null}
                {t.timezone ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.timeZone')}</span><div className="font-medium">{t.timezone}</div></div>
                ) : null}
                {t.response_time_hours ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.responseTimeLabel')}</span><div className="font-medium"><ResponseTimeText hours={t.response_time_hours} /></div></div>
                ) : t.avg_response_time_label ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.responseTimeLabel')}</span><div className="font-medium">{t.avg_response_time_label}</div></div>
                ) : null}
                {t.sliding_scale ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.slidingScale')}</span><div className="font-medium">{tr('profilePage.availableOnRequest')}</div></div>
                ) : null}
                {insuranceAccepted.length > 0 ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.insuranceAccepted')}</span><div className="font-medium">{insuranceAccepted.join(', ')}</div></div>
                ) : null}
                {t.free_consultation ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.freeConsultation')}</span><div className="font-medium">{tr('profilePage.offered')}</div></div>
                ) : null}
                {t.evening_weekend_availability ? (
                  <div><span className="text-muted-foreground">{tr('profilePage.eveningWeekendAvailability')}</span><div className="font-medium">{tr('profilePage.offered')}</div></div>
                ) : null}
              </div>

              {t.accessibility_notes && (
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed pt-1">
                  <span className="font-medium text-foreground">{tr('profilePage.accessibilityLabel')} </span>{t.accessibility_notes}
                </p>
              )}

              {t.therapist_fees_note && (
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed pt-1">
                  {t.therapist_fees_note}
                </p>
              )}

              {t.sliding_scale_note && (
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed pt-1">
                  <span className="font-medium text-foreground">{tr('profilePage.slidingScale')} </span>{t.sliding_scale_note}
                </p>
              )}

              {t.cancellation_policy && (
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed pt-1">
                  <span className="font-medium text-foreground">{tr('profilePage.cancellationPolicyLabel')} </span>{t.cancellation_policy}
                </p>
              )}

              {(acceptedCountries.length > 0 || t.client_location_note) && (
                <div className="mt-4 rounded-lg border border-border bg-muted/30 p-3">
                  <div className="text-xs font-medium text-foreground flex items-center gap-1.5 mb-1">
                    <Globe className="h-3.5 w-3.5 text-primary" /> {tr('profilePage.clientLocationsAccepted')}
                  </div>
                  {acceptedCountries.length > 0 && (
                    <p className="text-sm text-muted-foreground">{acceptedCountries.join(', ')}</p>
                  )}
                  {t.client_location_note && (
                    <p className="text-xs text-muted-foreground mt-1 whitespace-pre-line">{t.client_location_note}</p>
                  )}
                </div>
              )}

              {t.availability_windows && Object.keys(t.availability_windows).length > 0 && (
                <div className="mt-4">
                  <div className="text-xs text-muted-foreground mb-2">{tr('profilePage.weeklyAvailability')}</div>
                  <div className="overflow-x-auto">
                    <table className="text-xs">
                      <thead>
                        <tr className="text-muted-foreground">
                          <th className="text-left font-normal py-1 pr-3"></th>
                          {DAY_LABELS.map(([k, l]) => <th key={k} className="font-normal px-2">{l}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {WIN_LABELS.map(([w, wl]) => (
                          <tr key={w}>
                            <td className="py-1 pr-3 text-muted-foreground">{wl}</td>
                            {DAY_LABELS.map(([d]) => {
                              const on = (t.availability_windows?.[d] || []).includes(w);
                              return (
                                <td key={d} className="px-2 py-1 text-center">
                                  <span className={`inline-block h-3 w-3 rounded-sm ${on ? 'bg-primary' : 'bg-muted'}`} />
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </SectionCard>

            {/* 6. CREDENTIALS & BACKGROUND (years of experience + verified badge already shown in the hero, above) */}
            {(t.accreditation_body || t.accreditation_number || t.years_licensed || t.education_details || qualifications.length > 0 || therapyTypes.length > 0 || (t.professional_memberships && t.professional_memberships.length > 0) || t.additional_certifications || t.awards || t.publications || t.practice_website || socialLinkEntries.length > 0) && (
              <SectionCard title={tr('profilePage.credentialsBackground')} icon={GraduationCap}>
                {(t.accreditation_body || t.accreditation_number || t.years_licensed) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    {t.accreditation_body && (
                      <div>
                        <span className="text-xs text-muted-foreground">{tr('profilePage.accreditationBody')}</span>{' '}
                        <span className="font-medium">{t.accreditation_body}</span>
                      </div>
                    )}
                    {t.accreditation_number && (
                      <div>
                        <span className="text-xs text-muted-foreground">{tr('profilePage.accreditationNumber')}</span>{' '}
                        <span className="font-medium">{t.accreditation_number}</span>
                      </div>
                    )}
                    {t.years_licensed && (
                      <div>
                        <span className="text-xs text-muted-foreground">{tr('profilePage.yearsLicensedLabel')}</span>{' '}
                        <span className="font-medium">{t.years_licensed}</span>
                      </div>
                    )}
                  </div>
                )}
                {t.education_details && (
                  <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">{t.education_details}</p>
                )}
                {qualifications.length > 0 && (
                  <div>
                    <span className="text-xs text-muted-foreground">{tr('profilePage.qualifications')}</span>
                    <TagRow items={qualifications} variant="outline" />
                  </div>
                )}
                {therapyTypes.length > 0 && (
                  <div>
                    <span className="text-xs text-muted-foreground">{tr('profilePage.therapyTypes')}</span>
                    <TagRow items={therapyTypes} variant="outline" />
                  </div>
                )}
                {t.professional_memberships && t.professional_memberships.length > 0 && (
                  <div>
                    <span className="text-xs text-muted-foreground">{tr('profilePage.professionalMemberships')}</span>
                    <TagRow items={t.professional_memberships} variant="outline" />
                  </div>
                )}
                {t.additional_certifications && (
                  <div>
                    <span className="text-xs text-muted-foreground">{tr('profilePage.additionalCertifications')}</span>
                    <p className="text-sm whitespace-pre-line leading-relaxed">{t.additional_certifications}</p>
                  </div>
                )}
                {t.awards && (
                  <div>
                    <span className="text-xs text-muted-foreground">{tr('profilePage.awardsLabel')}</span>
                    <p className="text-sm whitespace-pre-line leading-relaxed">{t.awards}</p>
                  </div>
                )}
                {t.publications && (
                  <div>
                    <span className="text-xs text-muted-foreground">{tr('profilePage.publicationsLabel')}</span>
                    <p className="text-sm whitespace-pre-line leading-relaxed">{t.publications}</p>
                  </div>
                )}
                {(practiceWebsite || socialLinkEntries.length > 0) && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-sm">
                    {practiceWebsite && (
                      <a href={practiceWebsite} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
                        {tr('profilePage.visitPracticeWebsite')}
                      </a>
                    )}
                    {socialLinkEntries.map(([platform, url]) => (
                      <a key={platform} href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline capitalize">
                        {platform}
                      </a>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {/* CLIENT REVIEWS (LGBTQ+ badge already in the hero; client types already under "Areas I Can Help With" above) */}
            <SectionCard title={tr('profilePage.clientReviews')} icon={MessageSquare}>
              <TherapistReviews therapistId={t.id} />
            </SectionCard>



            {/* Mobile request block */}
            <div className="lg:hidden">{RequestBlock}</div>
          </div>

          {/* SIDE RAIL (desktop only) */}
          <aside className="hidden lg:block space-y-4">
            <div className="sticky top-24 space-y-4">
              {RequestBlock}
            </div>
          </aside>
        </div>
      </main>
      </DesktopShell>

      <MobileBottomNav />

      {id && (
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
