import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Globe, ChevronRight } from 'lucide-react';
import workspacePhoto from '@/assets/therapist-workspace-hero.webp';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { currencyOptions } from '@/lib/currencyUtils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { TherapistAvailabilityManager } from './TherapistAvailabilityManager';
import { TherapistDeleteAccountCard } from './settings/TherapistDeleteAccountCard';
import { LgbtqAffirmingBadge } from './LgbtqAffirmingBadge';
import type { Client } from './types';
import type { TherapistView } from './TherapistSidebar';
import { announceTherapistSetupSaved } from '@/lib/tourEvents';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';

const CLIENT_TYPES: { value: string; labelKey: string }[] = [
  { value: 'Adults', labelKey: 'therapistProfileView.clientTypes.adults' },
  { value: 'Teenagers', labelKey: 'therapistProfileView.clientTypes.teenagers' },
  { value: 'Children', labelKey: 'therapistProfileView.clientTypes.children' },
  { value: 'Couples', labelKey: 'therapistProfileView.clientTypes.couples' },
  { value: 'Families', labelKey: 'therapistProfileView.clientTypes.families' },
  { value: 'Students', labelKey: 'therapistProfileView.clientTypes.students' },
  { value: 'Professionals', labelKey: 'therapistProfileView.clientTypes.professionals' },
  { value: 'Older adults', labelKey: 'therapistProfileView.clientTypes.olderAdults' },
];
const STYLE_DESCRIPTORS: { value: string; labelKey: string }[] = [
  { value: 'Collaborative', labelKey: 'therapistProfileView.styleDescriptors.collaborative' },
  { value: 'Compassionate', labelKey: 'therapistProfileView.styleDescriptors.compassionate' },
  { value: 'Practical', labelKey: 'therapistProfileView.styleDescriptors.practical' },
  { value: 'Reflective', labelKey: 'therapistProfileView.styleDescriptors.reflective' },
  { value: 'Structured', labelKey: 'therapistProfileView.styleDescriptors.structured' },
  { value: 'Warm', labelKey: 'therapistProfileView.styleDescriptors.warm' },
  { value: 'Direct', labelKey: 'therapistProfileView.styleDescriptors.direct' },
  { value: 'Playful', labelKey: 'therapistProfileView.styleDescriptors.playful' },
];
const SESSION_FORMATS: { value: string; labelKey: string }[] = [
  { value: 'Online', labelKey: 'therapistProfileView.sessionFormatOptions.online' },
  { value: 'In person', labelKey: 'therapistProfileView.sessionFormatOptions.inPerson' },
  { value: 'Hybrid', labelKey: 'therapistProfileView.sessionFormatOptions.hybrid' },
];

type ProfileRow = Record<string, any>;

function Section({ value, title, summary, missing, danger, missingLabel, children }: {
  value: string; title: string; summary?: string; missing?: boolean; danger?: boolean; missingLabel?: string; children: ReactNode;
}) {
  return (
    <AccordionItem value={value} id={`profile-section-${value}`} className="border-b border-border/60 px-4 last:border-b-0 scroll-mt-20">
      <AccordionTrigger className="py-4 hover:no-underline">
        <div className="flex min-w-0 items-start gap-3 text-left">
          <div className="min-w-0">
            <div className={`flex items-center gap-2 text-[15px] font-semibold ${danger ? 'text-destructive' : 'text-foreground'}`}>
              {title}
              {missing && <span className="h-2 w-2 shrink-0 rounded-full bg-rust" role="img" aria-label={missingLabel} />}
            </div>
            {summary && <div className="mt-0.5 truncate text-[13px] text-muted-foreground">{summary}</div>}
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pb-5 space-y-4">{children}</AccordionContent>
    </AccordionItem>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="px-1 font-display text-[22px] leading-tight text-foreground">{title}</h3>
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card">{children}</div>
    </section>
  );
}

/**
 * TherapistProfileView — edit-and-save surface for the therapist's own
 * marketing profile. Credential verification lives in the Admin console;
 * this page is for editing what the therapist entered during signup and
 * onboarding, plus a delete-account section at the bottom.
 */
export function TherapistProfileView({
  activeClients = [],
  onNavigate,
  initialSection,
}: { activeClients?: Client[]; onNavigate?: (view: TherapistView) => void; initialSection?: string } = {}) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [saving, setSaving] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileRow>({});
  const [openSection, setOpenSection] = useState<string | undefined>(initialSection);

  // A caller elsewhere in the console (e.g. "Manage availability" on the
  // Sessions or Settings view) wants this page to open directly on a given
  // section instead of landing at the top and leaving the therapist to
  // hunt for it. Re-fires on every change, not just mount, since this
  // component stays mounted across repeat navigations to the same view.
  useEffect(() => {
    if (!initialSection) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opening a deep-linked section, paired with the imperative scrollIntoView() below; not computable during render
    setOpenSection(initialSection);
    // Scroll once now and again after the profile has loaded and the section
    // has opened, so the page lands on the section rather than above it.
    const scroll = () => document.getElementById(`profile-section-${initialSection}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    scroll();
    const timer = window.setTimeout(scroll, 600);
    return () => window.clearTimeout(timer);
  }, [initialSection]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (error) { setLoadFailed(true); setLoading(false); return; }
      // Default accepting-new-clients ON if it was never set (matches new DB default).
      const p: ProfileRow = (data as any) || {};
      if (p.therapist_available === null || p.therapist_available === undefined) {
        p.therapist_available = true;
      }
      // welcome_message, treatment_philosophy, and cultural_expertise are
      // admin-approval-gated: show the therapist's own latest submitted
      // draft (the _pending twin) if one is awaiting review, else the live
      // value. Saving always writes back to the _pending column, never live.
      if (p.welcome_message_pending !== null && p.welcome_message_pending !== undefined) p.welcome_message = p.welcome_message_pending;
      if (p.treatment_philosophy_pending !== null && p.treatment_philosophy_pending !== undefined) p.treatment_philosophy = p.treatment_philosophy_pending;
      if (p.cultural_expertise_pending !== null && p.cultural_expertise_pending !== undefined) p.cultural_expertise = p.cultural_expertise_pending;
      setProfile(p);
      setLoading(false);
    })();
  }, [user, attempt, setLoadFailed]);

  const set = (k: string, v: any) => setProfile((p) => ({ ...p, [k]: v }));

  const toggleInArr = (k: string, v: string) => {
    setProfile((p) => {
      const cur: string[] = Array.isArray(p[k]) ? p[k] : [];
      const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      return { ...p, [k]: next };
    });
  };

  const toArr = (v: unknown): string[] => {
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
    if (typeof v === 'string') return v.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const saveSection = async (sectionKey: string, payload: Record<string, any>) => {
    if (!user) return;
    setSaving(sectionKey);
    const { error } = await supabase.from('profiles').update(payload as any).eq('id', user.id);
    setSaving(null);
    if (error) {
      toast({ title: t('therapistProfileView.saveFailedTitle'), description: error.message, variant: 'destructive' });
    } else {
      toast({
        title: t('therapistProfileView.savedTitle'),
        description: t('therapistProfileView.sectionSavedDesc', { label: t(`therapistProfileView.sections.${sectionKey}.title`) }),
      });
      // The dashboard greeting and other shared UI read profile from the
      // auth context, not this component's own local copy — without this,
      // a saved change (e.g. professional title) only shows up after a
      // full reload.
      void refreshProfile();
      // Lets a paused app tour (the "set up how you'll work with Theralink"
      // step) resume automatically instead of staying dismissed.
      announceTherapistSetupSaved();
    }
  };

  const saveIdentity = () =>
    saveSection('identity', {
      nickname: profile.nickname ?? null,
      // Every dashboard and client screen shows public_display_name first,
      // so a name change has to land there too or it never appears.
      ...(profile.nickname?.trim() ? { public_display_name: profile.nickname.trim() } : {}),
      professional_title: profile.professional_title?.trim() || null,
      pronouns: profile.pronouns ?? null,
      public_pronouns: profile.public_pronouns?.trim() || null,
      therapist_bio: profile.therapist_bio ?? null,
      short_bio: profile.short_bio?.trim() || null,
      first_session_expectations: profile.first_session_expectations?.trim() || null,
      banner_url: profile.banner_url ?? null,
      website_url: profile.website_url?.trim() || null,
      intro_video_url: profile.intro_video_url ?? null,
      // welcome_message and treatment_philosophy are admin-approval-gated:
      // write only to the _pending twin, never the live column, so a draft
      // never reaches the public profile before an admin approves it.
      welcome_message_pending: profile.welcome_message?.trim() || null,
      treatment_philosophy_pending: profile.treatment_philosophy?.trim() || null,
    });

  const saveClinical = () =>
    saveSection('clinical', {
      therapist_specialties: toArr(profile.therapist_specialties),
      therapy_types: toArr(profile.therapy_types),
      therapist_modalities: toArr(profile.therapist_modalities),
      therapist_how_i_work: profile.therapist_how_i_work?.trim() || null,
      sliding_scale: !!profile.sliding_scale,
      lgbtq_affirming: !!profile.lgbtq_affirming,
      faith_based: !!profile.faith_based,
      accessibility_notes: profile.accessibility_notes ?? null,
      years_licensed: profile.years_licensed ?? null,
    });

  const saveFees = () =>
    saveSection('fees', {
      therapist_hourly_rate: profile.therapist_hourly_rate ?? null,
      therapist_currency: profile.therapist_currency ?? null,
      therapist_fees_note: profile.therapist_fees_note?.trim() || null,
      session_fee_min: profile.session_fee_min ?? null,
      session_fee_max: profile.session_fee_max ?? null,
      sliding_scale_note: profile.sliding_scale_note?.trim() || null,
      therapist_available: !!profile.therapist_available,
      session_length_minutes: profile.session_length_minutes ?? null,
      timezone: profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || null,
      response_time_hours: profile.response_time_hours ?? null,
      session_formats: Array.isArray(profile.session_formats) ? profile.session_formats : [],
    });

  const saveCredentials = () =>
    saveSection('credentials', {
      education_details: profile.education_details?.trim() || null,
      professional_memberships: toArr(profile.professional_memberships),
      additional_certifications: profile.additional_certifications?.trim() || null,
      awards: profile.awards?.trim() || null,
      publications: profile.publications?.trim() || null,
      practice_website: profile.practice_website?.trim() || null,
      insurance_accepted: toArr(profile.insurance_accepted),
      cancellation_policy: profile.cancellation_policy?.trim() || null,
      free_consultation: !!profile.free_consultation,
      evening_weekend_availability: !!profile.evening_weekend_availability,
      social_links: (profile.social_links && (profile.social_links.linkedin || profile.social_links.instagram || profile.social_links.twitter))
        ? profile.social_links
        : null,
    });

  const saveFit = () =>
    saveSection('fit', {
      public_client_types: Array.isArray(profile.public_client_types) ? profile.public_client_types : [],
      public_style_descriptors: Array.isArray(profile.public_style_descriptors) ? profile.public_style_descriptors : [],
      public_what_to_expect: profile.public_what_to_expect ?? null,
      public_good_fit_if: toArr(profile.public_good_fit_if),
      public_qualifications: toArr(profile.public_qualifications),
      public_years_experience: profile.public_years_experience ?? null,
      public_city: profile.public_city ?? null,
      public_country: profile.public_country ?? null,
      accepted_client_countries: toArr(profile.accepted_client_countries),
      client_location_note: profile.client_location_note?.trim() || null,
      who_i_work_with: profile.who_i_work_with?.trim() || null,
      min_client_age: profile.min_client_age ?? null,
      max_client_age: profile.max_client_age ?? null,
      // Admin-approval-gated: write only to the _pending twin, never live.
      cultural_expertise_pending: toArr(profile.cultural_expertise),
    });


  if (loadFailed) return <LoadFailed onRetry={() => { setLoading(true); retry(); }} className="m-4" />;
  if (loading) return <div className="p-8 flex justify-center"><BrandLoader className="h-5 w-5 animate-spin text-muted-foreground" /></div>;

  const listText = (v: unknown, n = 3) => toArr(v).slice(0, n).join(', ');
  const displayName = (profile.nickname || profile.full_name || '').trim() || t('therapistProfileView.title');
  const initial = displayName.charAt(0).toUpperCase();
  const years = profile.public_years_experience ?? profile.years_licensed;
  const headerLine = [profile.professional_title, years ? t('therapistProfileView.yearsShort', '{{count}} years', { count: Number(years) }) : null].filter(Boolean).join(' · ');
  const formats: string[] = Array.isArray(profile.session_formats) ? profile.session_formats : [];
  const summaries = {
    identity: [displayName, profile.professional_title].filter(Boolean).join(' · '),
    clinical: [listText(profile.therapist_modalities, 2), listText(profile.therapist_specialties, 2)].filter(Boolean).join(' · '),
    fit: listText(profile.public_client_types) || listText(profile.public_style_descriptors),
    credentials: (profile.education_details || '').split('\n')[0] || listText(profile.professional_memberships, 2),
    fees: [profile.therapist_hourly_rate ? `${profile.therapist_currency || ''} ${profile.therapist_hourly_rate}`.trim() : '', formats.join(', ')].filter(Boolean).join(' · '),
  };
  const missing = {
    identity: !profile.short_bio && !profile.therapist_bio,
    clinical: !summaries.clinical,
    fit: !summaries.fit,
    credentials: !summaries.credentials,
    fees: !profile.therapist_hourly_rate || formats.length === 0,
  };
  const checks: { done: boolean; label: string }[] = [
    { done: !!profile.avatar_url, label: t('therapistProfileView.need.photo', 'a photo') },
    { done: !missing.identity, label: t('therapistProfileView.need.bio', 'a short bio') },
    { done: !missing.clinical, label: t('therapistProfileView.need.clinical', 'how you work') },
    { done: !missing.fit, label: t('therapistProfileView.need.fit', 'who you work with') },
    { done: !!profile.therapist_hourly_rate, label: t('therapistProfileView.need.fees', 'your fees') },
    { done: formats.length > 0, label: t('therapistProfileView.need.formats', 'your session formats') },
    { done: !missing.credentials, label: t('therapistProfileView.need.credentials', 'your training') },
  ];
  const strength = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);
  const missingNames = checks.filter((c) => !c.done).map((c) => c.label);
  const missingLabel = t('therapistProfileView.missing', 'Something missing');

  const saveLabel = (sectionKey: string) => (saving === sectionKey ? t('therapistProfileView.saving') : t('therapistProfileView.save'));

  return (
    <div className="p-4 sm:p-6 space-y-8 max-w-3xl">
      <section className="on-photo relative isolate overflow-hidden rounded-3xl text-background">
        <img src={workspacePhoto} alt="" width={1600} height={1000} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/10" />
        <div className="flex min-h-[15rem] flex-col px-5 pb-5 pt-4">
          <div className="flex justify-end">
            <Link
              to="/dashboard?as=client"
              onClick={() => { try { sessionStorage.setItem('therapist_preview_client', '1'); } catch { /* optional */ } }}
              className="rounded-full border border-background/40 bg-background/15 px-3 py-1.5 text-[12.5px] font-semibold text-background backdrop-blur-sm hover:bg-background/25"
            >
              {t('therapistProfileView.clientView', 'Client view')}
            </Link>
          </div>
          <div className="mt-auto flex items-end gap-4">
            <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-background/70 bg-forest font-display text-2xl">
              {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" /> : initial}
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-display text-[28px] leading-tight tracking-tight">{displayName}</h1>
              {headerLine && <p className="truncate text-[14px] text-background/90">{headerLine}</p>}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-background/15 px-3 py-1 text-[12.5px] font-semibold backdrop-blur-sm">
              {profile.therapist_available ? t('therapistProfileView.accepting', 'Accepting new clients') : t('therapistProfileView.notAccepting', 'Not taking new clients')}
            </span>
            {profile.therapist_verified && (
              <span className="rounded-full bg-background/15 px-3 py-1 text-[12.5px] font-semibold backdrop-blur-sm">{t('therapistProfileView.verified')}</span>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="profile-strength" className="rounded-2xl border border-border/70 bg-card p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="profile-strength" className="text-[15px] font-semibold text-foreground">{t('therapistProfileView.strength', 'Profile strength')}</h2>
          <span className="text-[13px] font-semibold text-foreground">{strength}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={strength} aria-valuemin={0} aria-valuemax={100} aria-labelledby="profile-strength">
          <div className="h-full rounded-full bg-forest" style={{ width: `${strength}%` }} />
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {missingNames.length
            ? t('therapistProfileView.strengthHint', 'Add {{items}} so clients can choose with confidence.', { items: missingNames.slice(0, 2).join(t('therapistProfileView.and', ' and ')) })
            : t('therapistProfileView.strengthDone', 'Your profile is complete.')}
        </p>
      </section>

      {/* Directory listing is controlled in Settings → Public profile. */}


      <Accordion type="single" collapsible value={openSection} onValueChange={setOpenSection} className="space-y-8">
        <Group title={t('therapistProfileView.groups.clientsSee', 'What clients see')}>
        <Section value="identity" title={t('therapistProfileView.sections.identity.title')} missingLabel={missingLabel} summary={summaries.identity} missing={missing.identity}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.displayName')}</Label>
              <Input value={profile.nickname || ''} onChange={(e) => set('nickname', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.pronouns')}</Label>
              <Input value={profile.pronouns || ''} onChange={(e) => set('pronouns', e.target.value)} placeholder={t('therapistProfileView.fields.pronounsPlaceholder')} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.professionalTitle')}</Label>
            <Input
              value={profile.professional_title || ''}
              onChange={(e) => set('professional_title', e.target.value)}
              placeholder={t('therapistProfileView.fields.professionalTitlePlaceholder')}
            />
            <p className="text-[11px] text-muted-foreground">
              {t('therapistProfileView.fields.professionalTitleHelp')}
            </p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.publicPronouns')}</Label>
            <Input value={profile.public_pronouns || ''} onChange={(e) => set('public_pronouns', e.target.value)} placeholder={t('therapistProfileView.fields.publicPronounsPlaceholder')} />
            <p className="text-[11px] text-muted-foreground">{t('therapistProfileView.fields.publicPronounsHelp')}</p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.shortBio')}</Label>
            <Textarea rows={2} value={profile.short_bio || ''} onChange={(e) => set('short_bio', e.target.value)} placeholder={t('therapistProfileView.fields.shortBioPlaceholder')} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.bio')}</Label>
            <Textarea rows={4} value={profile.therapist_bio || ''} onChange={(e) => set('therapist_bio', e.target.value)} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.bannerUrl')}</Label>
              <Input value={profile.banner_url || ''} onChange={(e) => set('banner_url', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.introVideoUrl')}</Label>
              <Input value={profile.intro_video_url || ''} onChange={(e) => set('intro_video_url', e.target.value)} placeholder={t('therapistProfileView.fields.introVideoUrlPlaceholder')} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.websiteUrl')}</Label>
            <Input value={profile.website_url || ''} onChange={(e) => set('website_url', e.target.value)} placeholder="https://..." />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.firstSessionExpectations')}</Label>
            <Textarea rows={3} value={profile.first_session_expectations || ''} onChange={(e) => set('first_session_expectations', e.target.value)} placeholder={t('therapistProfileView.fields.firstSessionExpectationsPlaceholder')} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.welcomeMessage')}</Label>
            <Textarea rows={2} value={profile.welcome_message || ''} onChange={(e) => set('welcome_message', e.target.value)} placeholder={t('therapistProfileView.fields.welcomeMessagePlaceholder')} />
            <p className="text-[11px] text-muted-foreground">{t('therapistProfileView.fields.pendingApprovalNote')}</p>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.treatmentPhilosophy')}</Label>
            <Textarea rows={3} value={profile.treatment_philosophy || ''} onChange={(e) => set('treatment_philosophy', e.target.value)} placeholder={t('therapistProfileView.fields.treatmentPhilosophyPlaceholder')} />
            <p className="text-[11px] text-muted-foreground">{t('therapistProfileView.fields.pendingApprovalNote')}</p>
          </div>
          <Button size="sm" onClick={saveIdentity} disabled={saving === 'identity'}>
            {saveLabel('identity')}
          </Button>
        </Section>
        <Section value="clinical" title={t('therapistProfileView.sections.clinical.title')} missingLabel={missingLabel} summary={summaries.clinical} missing={missing.clinical}>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.howIWork')}</Label>
            <Textarea
              rows={4}
              value={profile.therapist_how_i_work || ''}
              onChange={(e) => set('therapist_how_i_work', e.target.value)}
              placeholder={t('therapistProfileView.fields.howIWorkPlaceholder')}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.modalities')}</Label>
            <Textarea rows={2} value={(profile.therapist_modalities || []).join('\n')} onChange={(e) => set('therapist_modalities', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={'CBT\nDBT\nEMDR'} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-specialties" className="text-xs">{t('therapistProfileView.fields.specialties')}</Label>
            <Textarea id="profile-specialties" rows={3} value={(profile.therapist_specialties || []).join('\n')} onChange={(e) => set('therapist_specialties', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.therapyTypes')}</Label>
            <Textarea rows={2} value={(profile.therapy_types || []).join('\n')} onChange={(e) => set('therapy_types', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={say('Individual Couples Family')} />
          </div>
          <div className="space-y-1.5 rounded-lg border border-border p-3">
            <Label className="text-xs">{t('therapistProfileView.fields.languages')}</Label>
            <p className="text-xs text-muted-foreground">
              {t('therapistProfileView.fields.languagesMovedNote')}
            </p>
            <Button size="sm" variant="outline" onClick={() => onNavigate?.('settings')} disabled={!onNavigate}>
              {t('therapistProfileView.fields.languagesMovedCta')}
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="profile-years-licensed" className="text-xs">{t('therapistProfileView.fields.yearsLicensed')}</Label>
              <Input id="profile-years-licensed" type="number" value={profile.years_licensed || ''} onChange={(e) => set('years_licensed', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5 flex flex-col justify-end">
              <Label htmlFor="profile-sliding-scale" className="text-xs">{t('therapistProfileView.fields.slidingScale')}</Label>
              <Switch id="profile-sliding-scale" checked={!!profile.sliding_scale} onCheckedChange={(v) => set('sliding_scale', v)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.accessibilityNotes')}</Label>
            <Textarea rows={2} value={profile.accessibility_notes || ''} onChange={(e) => set('accessibility_notes', e.target.value)} placeholder={t('therapistProfileView.fields.accessibilityNotesPlaceholder')} />
          </div>
          <div className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
            <div className="space-y-1">
              <Label htmlFor="profile-lgbtq-affirming" className="text-xs">{t('therapistProfileView.fields.lgbtqAffirming')}</Label>
              <p className="text-xs text-muted-foreground">{t('therapistProfileView.fields.lgbtqAffirmingHelp')}</p>
              {profile.lgbtq_affirming && <LgbtqAffirmingBadge className="mt-1" />}
            </div>
            <Switch id="profile-lgbtq-affirming" checked={!!profile.lgbtq_affirming} onCheckedChange={(v) => set('lgbtq_affirming', v)} />
          </div>
          <div className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
            <div className="space-y-1">
              <Label htmlFor="profile-faith-based" className="text-xs">{t('therapistProfileView.fields.faithBased')}</Label>
              <p className="text-xs text-muted-foreground">{t('therapistProfileView.fields.faithBasedHelp')}</p>
            </div>
            <Switch id="profile-faith-based" checked={!!profile.faith_based} onCheckedChange={(v) => set('faith_based', v)} />
          </div>
          <Button size="sm" onClick={saveClinical} disabled={saving === 'clinical'}>
            {saveLabel('clinical')}
          </Button>
        </Section>
        <Section value="fit" title={t('therapistProfileView.sections.fit.title')} missingLabel={missingLabel} summary={summaries.fit} missing={missing.fit}>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.yearsOfExperience')}</Label>
              <Input type="number" value={profile.public_years_experience || ''} onChange={(e) => set('public_years_experience', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.city')}</Label>
              <Input value={profile.public_city || ''} onChange={(e) => set('public_city', e.target.value)} placeholder={t('therapistProfileView.fields.cityPlaceholder')} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.country')}</Label>
              <Input value={profile.public_country || ''} onChange={(e) => set('public_country', e.target.value)} placeholder={t('therapistProfileView.fields.countryPlaceholder')} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs flex items-center gap-1.5"><Globe className="h-3.5 w-3.5" /> {t('therapistProfileView.fields.acceptedCountries')}</Label>
            <Textarea
              rows={3}
              value={(profile.accepted_client_countries || []).join('\n')}
              onChange={(e) => set('accepted_client_countries', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={say('United Kingdom Ireland United States Worldwide online')}
            />
            <p className="text-xs text-muted-foreground">{t('therapistProfileView.fields.acceptedCountriesHelp')}</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.clientLocationNote')}</Label>
            <Textarea
              rows={2}
              value={profile.client_location_note || ''}
              onChange={(e) => set('client_location_note', e.target.value)}
              placeholder={t('therapistProfileView.fields.clientLocationNotePlaceholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.whoYouWorkWith')}</Label>
            <div className="flex flex-wrap gap-2">
              {CLIENT_TYPES.map(({ value: ct, labelKey }) => {
                const active = Array.isArray(profile.public_client_types) && profile.public_client_types.includes(ct);
                return (
                  <button key={ct} type="button" onClick={() => toggleInArr('public_client_types', ct)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-border hover:bg-muted'}`}>
                    {t(labelKey)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.whoIWorkWith')}</Label>
            <Textarea rows={2} value={profile.who_i_work_with || ''} onChange={(e) => set('who_i_work_with', e.target.value)} placeholder={t('therapistProfileView.fields.whoIWorkWithPlaceholder')} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.minClientAge')}</Label>
              <Input type="number" value={profile.min_client_age || ''} onChange={(e) => set('min_client_age', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.maxClientAge')}</Label>
              <Input type="number" value={profile.max_client_age || ''} onChange={(e) => set('max_client_age', parseInt(e.target.value) || null)} />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.culturalExpertise')}</Label>
            <Textarea
              rows={2}
              value={(profile.cultural_expertise || []).join('\n')}
              onChange={(e) => set('cultural_expertise', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={t('therapistProfileView.fields.culturalExpertisePlaceholder')}
            />
            <p className="text-[11px] text-muted-foreground">{t('therapistProfileView.fields.pendingApprovalNote')}</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.therapeuticStyle')}</Label>
            <div className="flex flex-wrap gap-2">
              {STYLE_DESCRIPTORS.map(({ value: s, labelKey }) => {
                const active = Array.isArray(profile.public_style_descriptors) && profile.public_style_descriptors.includes(s);
                return (
                  <button key={s} type="button" onClick={() => toggleInArr('public_style_descriptors', s)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-border hover:bg-muted'}`}>
                    {t(labelKey)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.whatToExpect')}</Label>
            <Textarea rows={3} value={profile.public_what_to_expect || ''} onChange={(e) => set('public_what_to_expect', e.target.value)} placeholder={t('therapistProfileView.fields.whatToExpectPlaceholder')} />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.goodFitIf')}</Label>
            <Textarea
              rows={3}
              value={(profile.public_good_fit_if || []).join('\n')}
              onChange={(e) => set('public_good_fit_if', e.target.value.split(/\n+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={say('You experience anxiety or burnout You prefer structured CBT techniques You want practical tools between sessions')}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.qualifications')}</Label>
            <Textarea
              rows={3}
              value={(profile.public_qualifications || []).join('\n')}
              onChange={(e) => set('public_qualifications', e.target.value.split(/\n+/).map((s: string) => s.trim()).filter(Boolean))}
              placeholder={say('MSc Clinical Psychology, University of X BACP Registered EMDR Level 2 Certified')}
            />
          </div>

          <Button size="sm" onClick={saveFit} disabled={saving === 'fit'}>
            {saveLabel('fit')}
          </Button>
        </Section>
        <Section value="credentials" title={t('therapistProfileView.sections.credentials.title')} missingLabel={missingLabel} summary={summaries.credentials} missing={missing.credentials}>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.educationDetails')}</Label>
            <Textarea rows={3} value={profile.education_details || ''} onChange={(e) => set('education_details', e.target.value)} placeholder={t('therapistProfileView.fields.educationDetailsPlaceholder')} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.professionalMemberships')}</Label>
            <Textarea rows={2} value={(profile.professional_memberships || []).join('\n')} onChange={(e) => set('professional_memberships', e.target.value.split(/[\n;]+/).map((s: string) => s.trim()).filter(Boolean))} placeholder={'BACP\nUKCP'} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.additionalCertifications')}</Label>
            <Textarea rows={2} value={profile.additional_certifications || ''} onChange={(e) => set('additional_certifications', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.awards')}</Label>
            <Textarea rows={2} value={profile.awards || ''} onChange={(e) => set('awards', e.target.value)} placeholder={t('therapistProfileView.fields.awardsPlaceholder')} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.publications')}</Label>
            <Textarea rows={2} value={profile.publications || ''} onChange={(e) => set('publications', e.target.value)} placeholder={t('therapistProfileView.fields.publicationsPlaceholder')} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.practiceWebsite')}</Label>
              <Input value={profile.practice_website || ''} onChange={(e) => set('practice_website', e.target.value)} placeholder="https://..." />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.insuranceAccepted')}</Label>
              <Input value={(profile.insurance_accepted || []).join(', ')} onChange={(e) => set('insurance_accepted', e.target.value.split(/[,;]+/).map((s: string) => s.trim()).filter(Boolean))} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input value={profile.social_links?.linkedin || ''} onChange={(e) => set('social_links', { ...(profile.social_links || {}), linkedin: e.target.value })} placeholder="LinkedIn" />
            <Input value={profile.social_links?.instagram || ''} onChange={(e) => set('social_links', { ...(profile.social_links || {}), instagram: e.target.value })} placeholder={say('Instagram')} />
            <Input value={profile.social_links?.twitter || ''} onChange={(e) => set('social_links', { ...(profile.social_links || {}), twitter: e.target.value })} placeholder={say('Twitter / X')} />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.cancellationPolicy')}</Label>
            <Textarea rows={2} value={profile.cancellation_policy || ''} onChange={(e) => set('cancellation_policy', e.target.value)} placeholder={t('therapistProfileView.fields.cancellationPolicyPlaceholder')} />
          </div>
          <div className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
            <Label htmlFor="profile-free-consultation" className="text-xs">{t('therapistProfileView.fields.freeConsultation')}</Label>
            <Switch id="profile-free-consultation" checked={!!profile.free_consultation} onCheckedChange={(v) => set('free_consultation', v)} />
          </div>
          <div className="flex items-start justify-between gap-3 rounded-lg border border-border p-3">
            <Label htmlFor="profile-evening-weekend" className="text-xs">{t('therapistProfileView.fields.eveningWeekendAvailability')}</Label>
            <Switch id="profile-evening-weekend" checked={!!profile.evening_weekend_availability} onCheckedChange={(v) => set('evening_weekend_availability', v)} />
          </div>
          <Button size="sm" onClick={saveCredentials} disabled={saving === 'credentials'}>
            {saveLabel('credentials')}
          </Button>
        </Section>
        </Group>
        <Group title={t('therapistProfileView.groups.sessions', 'Sessions')}>
        <Section value="fees" title={t('therapistProfileView.sections.fees.title')} missingLabel={missingLabel} summary={summaries.fees} missing={missing.fees}>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.hourlyRate')}</Label>
              <Input type="number" value={profile.therapist_hourly_rate || ''} onChange={(e) => set('therapist_hourly_rate', parseInt(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.currency')}</Label>
              <Select value={profile.therapist_currency || ''} onValueChange={(v) => set('therapist_currency', v)}>
                <SelectTrigger>
                  <SelectValue placeholder={t('therapistProfileView.fields.currencyPlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  {currencyOptions(t).map(({ code, label }) => (
                    <SelectItem key={code} value={code}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.sessionLengthMinutes')}</Label>
              <Input type="number" value={profile.session_length_minutes || ''} onChange={(e) => set('session_length_minutes', parseInt(e.target.value) || null)} placeholder="50" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.feesNote')}</Label>
            <Textarea
              rows={3}
              value={profile.therapist_fees_note || ''}
              onChange={(e) => set('therapist_fees_note', e.target.value)}
              placeholder={t('therapistProfileView.fields.feesNotePlaceholder')}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.feeRangeMin')}</Label>
              <Input type="number" value={profile.session_fee_min || ''} onChange={(e) => set('session_fee_min', parseFloat(e.target.value) || null)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.feeRangeMax')}</Label>
              <Input type="number" value={profile.session_fee_max || ''} onChange={(e) => set('session_fee_max', parseFloat(e.target.value) || null)} />
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">{t('therapistProfileView.fields.feeRangeHelp')}</p>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.slidingScaleNote')}</Label>
            <Textarea rows={2} value={profile.sliding_scale_note || ''} onChange={(e) => set('sliding_scale_note', e.target.value)} placeholder={t('therapistProfileView.fields.slidingScaleNotePlaceholder')} />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">{t('therapistProfileView.fields.sessionFormats')}</Label>
            <div className="flex flex-wrap gap-2">
              {SESSION_FORMATS.map(({ value: fmt, labelKey }) => {
                const active = Array.isArray(profile.session_formats) && profile.session_formats.includes(fmt);
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => toggleInArr('session_formats', fmt)}
                    className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background text-foreground border-border hover:bg-muted'}`}
                  >
                    {t(labelKey)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.timeZone')}</Label>
              <Input value={profile.timezone || ''} onChange={(e) => set('timezone', e.target.value)} placeholder={t('therapistProfileView.fields.timeZonePlaceholder')} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">{t('therapistProfileView.fields.responseTime')}</Label>
              <select
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                value={profile.response_time_hours ?? ''}
                onChange={(e) => set('response_time_hours', e.target.value === '' ? null : parseInt(e.target.value))}
              >
                <option value="">{t('therapistProfileView.fields.responseTimeSelect')}</option>
                <option value="2">{t('therapistProfileView.fields.responseTimeFewHours')}</option>
                <option value="12">{t('therapistProfileView.fields.responseTimeSameDay')}</option>
                <option value="24">{t('therapistProfileView.fields.responseTime24h')}</option>
                <option value="48">{t('therapistProfileView.fields.responseTime48h')}</option>
              </select>
            </div>
          </div>

          <Button size="sm" onClick={saveFees} disabled={saving === 'fees'}>
            {saveLabel('fees')}
          </Button>
        </Section>
        <Section value="availability" title={t('therapistProfileView.sections.availability.title')} missingLabel={missingLabel} summary={t('therapistProfileView.summaries.availability', 'Your weekly times for sessions')}>
          <TherapistAvailabilityManager activeClients={activeClients} onNavigate={onNavigate} />
        </Section>
        </Group>
        <Group title={t('therapistProfileView.groups.account', 'Account')}>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="flex w-full items-center justify-between gap-3 border-b border-border/60 px-4 py-4 text-left hover:bg-muted/50"
            >
              <span className="min-w-0">
                <span className="block text-[15px] font-semibold text-foreground">{t('therapistProfileView.billingRow', 'Billing and plan')}</span>
                <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                  {t('therapistProfileView.billingSummary', '{{count}} active clients · plans, invoices and superbills', { count: activeClients.length })}
                </span>
              </span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          )}
        <Section value="delete" title={t('therapistProfileView.sections.delete.title')} missingLabel={missingLabel} danger summary={t('therapistProfileView.summaries.delete', 'Remove your profile and account')}>
          <TherapistDeleteAccountCard />
        </Section>
        </Group>
      </Accordion>
    </div>
  );
}
