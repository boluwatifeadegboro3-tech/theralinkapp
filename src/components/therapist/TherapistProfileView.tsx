import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, ChevronDown } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useSavedSessionFee } from '@/hooks/useSavedSessionFee';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { formatSessionFee } from '@/lib/sessionFee';
import { format } from '@/lib/dateFormat';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { announceTherapistSetupSaved } from '@/lib/tourEvents';
import { cn } from '@/lib/utils';
import { useSay } from '@/i18n/plain';
import forestPhoto from '@/assets/landing-forest.webp';
import { SessionFeeRow } from './SessionFeeRow';
import { TherapistAvailabilityManager } from './TherapistAvailabilityManager';
import type { Client } from './types';
import type { TherapistView } from './TherapistSidebar';
import {
  SECTION_KEYS, changedPayload, hoursSummary, isTakingClients, toEditable, toList,
  type HoursSlot, type ProfileRow, type SectionKey,
} from './profile/profileFields';

const CLIENT_TYPES = [
  ['Adults', 'adults'], ['Teenagers', 'teenagers'], ['Children', 'children'], ['Couples', 'couples'],
  ['Families', 'families'], ['Students', 'students'], ['Professionals', 'professionals'], ['Older adults', 'olderAdults'],
];
const STYLES = [
  ['Collaborative', 'collaborative'], ['Compassionate', 'compassionate'], ['Practical', 'practical'], ['Reflective', 'reflective'],
  ['Structured', 'structured'], ['Warm', 'warm'], ['Direct', 'direct'], ['Playful', 'playful'],
];
const FORMATS = [['Online', 'online'], ['In person', 'inPerson'], ['Hybrid', 'hybrid']];

/** Less used questions stay folded so each page opens short. */
function MoreFields({ children }: { children: ReactNode }) {
  const say = useSay();
  return (
    <details className="group rounded-3xl border border-border/70 bg-card">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-5 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {say('More details')}
        <ChevronDown aria-hidden="true" className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-6 px-5 pb-6 pt-2">{children}</div>
    </details>
  );
}

/**
 * The therapist's own profile: their name on a photo, whether they take new
 * clients, and one tile per part that opens its own page. A missing part says Add.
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
  const { goBack } = useSmartBack('/therapist?view=profile');
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saved, setSaved] = useState<ProfileRow>({});
  const [profile, setProfile] = useState<ProfileRow>({});
  const [slots, setSlots] = useState<HoursSlot[] | null>(null);
  const [slotsFailed, setSlotsFailed] = useState(false);
  const savedFee = useSavedSessionFee(user?.id);
  const section = SECTION_KEYS.find((k) => k === initialSection);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (error) { setLoadFailed(true); setLoading(false); return; }
      const p = toEditable((data as ProfileRow) || {});
      setSaved(p);
      setProfile(p);
      setLoading(false);
    })();
  }, [user, attempt, setLoadFailed]);

  // Read again on every return to the card, because the hours page saves itself.
  useEffect(() => {
    if (!user || section) return;
    let active = true;
    void (async () => {
      const { data, error } = await supabase.from('therapist_availability_slots')
        .select('day_of_week, start_time, end_time').eq('therapist_id', user.id).eq('is_active', true);
      if (!active) return;
      setSlotsFailed(!!error);
      setSlots(error ? null : ((data as HoursSlot[]) ?? []));
    })();
    return () => { active = false; };
  }, [user, section]);

  const payload = section ? changedPayload(section, profile, saved) : {};
  const dirty = Object.keys(payload).length > 0;
  const guard = useUnsavedChangesGuard(dirty, { includeQuery: true });

  // Opening or leaving a part starts from the top, with what is really saved.
  const [shownSection, setShownSection] = useState(section);
  if (shownSection !== section) {
    setShownSection(section);
    setProfile(saved);
  }
  useEffect(() => {
    if (!section || loading) return;
    headingRef.current?.closest('main')?.scrollTo?.({ top: 0 });
    window.scrollTo?.({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [section, loading]);

  const set = (k: string, v: unknown) => setProfile((p) => ({ ...p, [k]: v }));
  const toggle = (k: string, v: string) => setProfile((p) => {
    const cur = toList(p[k]);
    return { ...p, [k]: cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v] };
  });

  const save = async () => {
    if (!user) return;
    if (!dirty) { goBack(); return; }
    setSaving(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the payload is built field by field
    const { error } = await supabase.from('profiles').update(payload as any).eq('id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: t('therapistProfileView.saveFailedTitle'), description: say('Nothing changed. Please try again.'), variant: 'destructive' });
      return;
    }
    setSaved({ ...profile, ...payload });
    toast({ title: t('therapistProfileView.savedTitle') });
    // Greetings and other shared screens read the profile from the auth context.
    void refreshProfile();
    // Lets a paused tour carry on.
    announceTherapistSetupSaved();
    guard.allowNavigation();
    goBack();
  };

  const setTaking = async (on: boolean) => {
    if (!user) return;
    const before = saved;
    const next = { therapist_available: on, public_accepting_clients: on };
    setSaved((p) => ({ ...p, ...next }));
    const { error } = await supabase.from('profiles').update(next).eq('id', user.id);
    if (error) { setSaved(before); notifyChangeFailed(); }
  };

  const pickPhoto = async (file: File | undefined) => {
    if (!file || !user) return;
    setUploading(true);
    const path = `${user.id}/photo-${Date.now()}.${file.name.split('.').pop() || 'jpg'}`;
    const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
    setUploading(false);
    if (error) {
      toast({ title: t('therapistProfileView.saveFailedTitle'), description: say('Nothing changed. Please try again.'), variant: 'destructive' });
      return;
    }
    set('photo', supabase.storage.from('therapist-public-photos').getPublicUrl(path).data.publicUrl);
  };

  if (loadFailed) return <LoadFailed onRetry={() => { setLoading(true); retry(); }} className="m-4" />;
  if (loading) return <div className="flex justify-center p-8"><BrandLoader className="h-5 w-5 text-muted-foreground" /></div>;

  const label = (key: string) => t(`therapistProfileView.fields.${key}`);
  const name = (saved.nickname || saved.full_name || '').trim() || t('therapistProfileView.title');
  const titles: Record<SectionKey, string> = {
    identity: say('About you'),
    clinical: label('howIWork'),
    fit: t('profilePage.areasICanHelpWith'),
    fees: say('Session fee'),
    availability: say('Hours'),
    credentials: say('Training and registration'),
  };

  /* ---- fields ---- */
  const hint = (id: string, words?: string) => words && <p id={`${id}-hint`} className="text-[13px] leading-5 text-muted-foreground">{words}</p>;
  const field = (k: string, words: string, opts: { rows?: number; number?: boolean; placeholder?: string; help?: string; max?: number } = {}) => {
    const id = `profile-${k}`;
    const v = profile[k];
    const props = {
      id, placeholder: opts.placeholder, maxLength: opts.max, 'aria-describedby': opts.help ? `${id}-hint` : undefined,
      value: Array.isArray(v) ? v.join('\n') : v ?? '',
    };
    return (
      <div className="space-y-2">
        <Label htmlFor={id} className="text-[14px] font-semibold">{words}</Label>
        {opts.rows
          ? <Textarea {...props} rows={opts.rows} onChange={(e) => set(k, e.target.value)} className="rounded-2xl text-[16px] leading-6" />
          : <Input {...props} type={opts.number ? 'number' : 'text'} className="h-12 rounded-2xl text-[16px]"
              onChange={(e) => set(k, opts.number ? parseInt(e.target.value) || null : e.target.value)} />}
        {hint(id, opts.help)}
      </div>
    );
  };
  const toggleRow = (k: string, words: string, help?: string) => (
    <div className="flex min-h-12 items-center justify-between gap-4">
      <div className="space-y-1">
        <Label htmlFor={`profile-${k}`} className="text-[15px] font-semibold">{words}</Label>
        {hint(`profile-${k}`, help)}
      </div>
      <Switch id={`profile-${k}`} checked={!!profile[k]} onCheckedChange={(v) => set(k, v)} />
    </div>
  );
  const chips = (k: string, words: string, options: string[][], group: string) => (
    <fieldset className="space-y-3">
      <legend className="text-[14px] font-semibold text-foreground">{words}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([value, key]) => {
          const on = toList(profile[k]).includes(value);
          return (
            <button key={value} type="button" aria-pressed={on} onClick={() => toggle(k, value)}
              className={cn('min-h-11 rounded-full border px-4 text-[14px] transition-colors', on ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-foreground hover:bg-muted')}>
              {t(`therapistProfileView.${group}.${key}`)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
  const avatar = (url: string | null, size: string) => (
    <span aria-hidden="true" className={cn('flex items-center justify-center overflow-hidden rounded-full bg-sage-pale font-display text-forest', size)}>
      <TherapistPhotoImg src={url} alt="" className="h-full w-full object-cover" fallback={name.split(/\s+/).slice(0, 2).map((w: string) => w[0]?.toUpperCase()).join('')} />
    </span>
  );
  const checkedNote = label('pendingApprovalNote');

  const bodies: Record<SectionKey, ReactNode> = {
    identity: (
      <>
        <div className="flex items-center gap-5">
          {avatar(profile.photo, 'h-20 w-20 shrink-0 text-[26px]')}
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border bg-card px-5 text-[14px] font-semibold text-forest focus-within:ring-2 focus-within:ring-ring hover:bg-muted">
            {uploading ? t('therapistProfileView.saving') : say('Choose a photo')}
            <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => void pickPhoto(e.target.files?.[0])} />
          </label>
        </div>
        {field('nickname', label('displayName'))}
        {field('professional_title', label('professionalTitle'), { placeholder: label('professionalTitlePlaceholder') })}
        {field('short_bio', label('shortBio'), { rows: 2, help: say('The first thing people read. One or two sentences.') })}
        {field('therapist_bio', label('bio'), { rows: 6, max: saved.public_bio ? 280 : undefined })}
        <MoreFields>
          {field('public_pronouns', label('pronouns'), { placeholder: label('pronounsPlaceholder') })}
          {field('public_city', label('city'), { placeholder: label('cityPlaceholder') })}
          {field('public_country', label('country'), { placeholder: label('countryPlaceholder') })}
          {field('intro_video_url', label('introVideoUrl'), { placeholder: 'https://' })}
          {field('website_url', label('websiteUrl'), { placeholder: 'https://' })}
          {field('profile_banner_url', label('bannerUrl'), { placeholder: 'https://', help: checkedNote })}
        </MoreFields>
      </>
    ),
    clinical: (
      <>
        {field('therapist_how_i_work', label('howIWork'), { rows: 5, placeholder: label('howIWorkPlaceholder') })}
        {field('therapist_modalities', label('modalities'), { rows: 3, placeholder: 'CBT\nDBT\nEMDR' })}
        {chips('public_style_descriptors', label('therapeuticStyle'), STYLES, 'styleDescriptors')}
        {field('first_session_expectations', label('firstSessionExpectations'), { rows: 3, placeholder: label('firstSessionExpectationsPlaceholder') })}
        <MoreFields>
          {field('welcome_message', label('welcomeMessage'), { rows: 3, placeholder: label('welcomeMessagePlaceholder'), help: checkedNote })}
          {field('treatment_philosophy', label('treatmentPhilosophy'), { rows: 3, placeholder: label('treatmentPhilosophyPlaceholder'), help: checkedNote })}
          {field('public_what_to_expect', t('profilePage.whatToExpect'), { rows: 3 })}
          {field('therapy_types', label('therapyTypes'), { rows: 3 })}
          {field('accessibility_notes', label('accessibilityNotes'), { rows: 2, placeholder: label('accessibilityNotesPlaceholder') })}
        </MoreFields>
      </>
    ),
    fit: (
      <>
        {field('therapist_specialties', label('specialties'), { rows: 5 })}
        {chips('public_client_types', label('whoYouWorkWith'), CLIENT_TYPES, 'clientTypes')}
        {field('public_good_fit_if', label('goodFitIf'), { rows: 3 })}
        <MoreFields>
          {field('who_i_work_with', label('whoIWorkWith'), { rows: 2, placeholder: label('whoIWorkWithPlaceholder') })}
          <div className="grid grid-cols-2 gap-4">
            {field('min_client_age', label('minClientAge'), { number: true })}
            {field('max_client_age', label('maxClientAge'), { number: true })}
          </div>
          {field('cultural_expertise', label('culturalExpertise'), { rows: 3, placeholder: label('culturalExpertisePlaceholder'), help: checkedNote })}
          {toggleRow('lgbtq_affirming', label('lgbtqAffirming'), label('lgbtqAffirmingHelp'))}
          {toggleRow('faith_based', label('faithBased'), label('faithBasedHelp'))}
          {field('accepted_client_countries', label('acceptedCountries'), { rows: 3, help: label('acceptedCountriesHelp') })}
          {field('client_location_note', label('clientLocationNote'), { rows: 2, placeholder: label('clientLocationNotePlaceholder') })}
          <p className="text-[14px] text-muted-foreground">
            {label('languagesMovedNote')}{' '}
            <Link to="/therapist?view=settings#discoverability" className="font-semibold text-forest underline underline-offset-4">{label('languagesMovedCta')}</Link>
          </p>
        </MoreFields>
      </>
    ),
    fees: (
      <>
        <SessionFeeRow saved={savedFee} className="rounded-3xl border border-border/70 bg-card px-5 py-5" />
        <p className="text-[14px] text-muted-foreground">{say('One fee for every session. It is the same here and in Billing.')}</p>
        {field('session_length_minutes', label('sessionLengthMinutes'), { number: true, placeholder: '50' })}
        {chips('session_formats', label('sessionFormats'), FORMATS, 'sessionFormatOptions')}
        {toggleRow('free_consultation', label('freeConsultation'))}
        <MoreFields>
          {toggleRow('sliding_scale', label('slidingScale'))}
          {field('sliding_scale_note', label('slidingScaleNote'), { rows: 2, placeholder: label('slidingScaleNotePlaceholder') })}
          {field('therapist_fees_note', label('feesNote'), { rows: 3 })}
          {field('cancellation_policy', label('cancellationPolicy'), { rows: 2, placeholder: label('cancellationPolicyPlaceholder') })}
          {field('insurance_accepted', label('insuranceAccepted'))}
          {toggleRow('evening_weekend_availability', label('eveningWeekendAvailability'))}
          {field('timezone', label('timeZone'), { placeholder: label('timeZonePlaceholder') })}
          <div className="space-y-2">
            <Label htmlFor="profile-response_time_hours" className="text-[14px] font-semibold">{label('responseTime')}</Label>
            <select id="profile-response_time_hours" className="h-12 w-full rounded-2xl border border-input bg-background px-3 text-[16px]"
              value={profile.response_time_hours ?? ''} onChange={(e) => set('response_time_hours', e.target.value === '' ? null : parseInt(e.target.value))}>
              <option value="">{label('responseTimeSelect')}</option>
              <option value="2">{label('responseTimeFewHours')}</option>
              <option value="12">{label('responseTimeSameDay')}</option>
              <option value="24">{label('responseTime24h')}</option>
              <option value="48">{label('responseTime48h')}</option>
            </select>
          </div>
        </MoreFields>
      </>
    ),
    availability: <TherapistAvailabilityManager activeClients={activeClients} onNavigate={onNavigate} />,
    credentials: (
      <>
        {field('education_details', label('educationDetails'), { rows: 4, placeholder: label('educationDetailsPlaceholder') })}
        {field('public_qualifications', label('qualifications'), { rows: 3 })}
        {field('professional_memberships', label('professionalMemberships'), { rows: 2, placeholder: 'BACP\nUKCP' })}
        {field('public_years_experience', label('yearsOfExperience'), { number: true })}
        <p className="text-[14px] text-muted-foreground">
          {say('Your registration body and number are kept in Settings.')}{' '}
          <Link to="/therapist?view=settings#discoverability" className="font-semibold text-forest underline underline-offset-4">{label('languagesMovedCta')}</Link>
        </p>
        <MoreFields>
          {field('years_licensed', label('yearsLicensed'), { number: true })}
          {field('additional_certifications', label('additionalCertifications'), { rows: 2 })}
          {field('awards', label('awards'), { rows: 2, placeholder: label('awardsPlaceholder') })}
          {field('publications', label('publications'), { rows: 2, placeholder: label('publicationsPlaceholder') })}
          {field('practice_website', label('practiceWebsite'), { placeholder: 'https://' })}
          {([['linkedin', 'LinkedIn'], ['instagram', 'Instagram'], ['twitter', 'X']]).map(([k, words]) => (
            <div key={k} className="space-y-2">
              <Label htmlFor={`profile-${k}`} className="text-[14px] font-semibold">{words}</Label>
              <Input id={`profile-${k}`} value={profile.social_links?.[k] || ''} placeholder="https://" className="h-12 rounded-2xl text-[16px]"
                onChange={(e) => set('social_links', { ...(profile.social_links || {}), [k]: e.target.value })} />
            </div>
          ))}
        </MoreFields>
      </>
    ),
  };

  if (section) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 pb-10 pt-5 sm:px-8 lg:pt-8">
        <button type="button" onClick={() => goBack()} aria-label={t('profilePage.back')} className="-ml-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full text-forest hover:bg-muted">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 ref={headingRef} tabIndex={-1} className="mt-3 font-display text-[32px] leading-tight tracking-tight text-foreground focus-visible:!outline-none">{titles[section]}</h1>
        <div className="mt-7 space-y-7">{bodies[section]}</div>
        {section !== 'availability' && (
          <Button onClick={() => void save()} disabled={saving || uploading} className="mt-8 h-12 w-full rounded-full text-[15px] font-semibold">
            {saving ? t('therapistProfileView.saving') : dirty ? t('therapistProfileView.save') : say('Done')}
          </Button>
        )}
        <UnsavedChangesDialog guard={guard} />
      </div>
    );
  }

  /* ---- the card ---- */
  const first = (v: unknown, n = 3) => toList(v).slice(0, n).join(', ');
  const formats = FORMATS.filter(([v]) => toList(saved.session_formats).includes(v)).map(([, k]) => t(`therapistProfileView.sessionFormatOptions.${k}`)).join(', ');
  const taking = isTakingClients(saved);
  const listed = !!saved.discoverable && saved.discoverable_status === 'approved';
  // A Sunday, so adding the day number lands on that weekday.
  const dayName = (d: number) => format(new Date(2026, 0, 4 + d), 'EEE');
  // "null" is an unfinished read, which must never be shown as missing.
  const rows: { key: SectionKey; value: string | null }[] = [
    { key: 'identity', value: saved.short_bio || saved.therapist_bio || '' },
    { key: 'clinical', value: saved.therapist_how_i_work || first(saved.therapist_modalities) },
    { key: 'fit', value: first(saved.therapist_specialties, 4) || first(saved.public_client_types) },
    {
      key: 'fees',
      value: savedFee.failed ? say("We couldn't load your fee.") : savedFee.loading ? null
        : savedFee.fee
          ? saved.session_length_minutes
            ? `${formatSessionFee(savedFee.fee)} · ${t('profilePage.minutesValue', { minutes: saved.session_length_minutes })}`
            : say('{{formatSessionFee}} per session', { formatSessionFee: formatSessionFee(savedFee.fee) })
          : '',
    },
    { key: 'availability', value: slotsFailed ? say('Could not be checked') : slots && hoursSummary(slots, dayName).replace(' · ', ', ') },
    { key: 'credentials', value: [saved.accreditation_body, (saved.education_details || '').split('\n')[0] || first(saved.public_qualifications, 2) || first(saved.professional_memberships, 2)].filter(Boolean).join(' · ') },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-10 sm:px-8 md:pt-8">
      <div className="space-y-5">
      <header className="on-photo relative isolate -mx-5 overflow-hidden px-5 pb-7 pt-3 text-white sm:-mx-8 sm:px-8 md:mx-0 md:rounded-[28px]">
        <img src={forestPhoto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.7),rgba(18,38,31,.45)_40%,rgba(18,38,31,.92))]" />
        <div className="flex min-h-11 items-center justify-end">
          {user && (
            <Link to={`/therapists/${user.id}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold underline-offset-4 hover:underline">{say('See as a client')}</Link>
          )}
        </div>
        <div className="mt-10 flex items-center gap-4">
          {avatar(saved.photo, 'h-[76px] w-[76px] shrink-0 text-[28px]')}
          <div className="min-w-0">
            <h1 className="font-display text-[29px] leading-tight tracking-tight text-white">{name}</h1>
            <p className="mt-1 text-[15px] text-white/90">{[saved.professional_title || first(saved.therapist_modalities, 1), formats].filter(Boolean).join(' · ')}</p>
            {saved.therapist_verified && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[14px] font-semibold"><BadgeCheck className="h-4 w-4" aria-hidden="true" />{t('therapistProfileView.verified')}</p>
            )}
          </div>
        </div>
      </header>

      <div className="flex items-center justify-between gap-4 rounded-3xl border border-border/70 bg-card px-5 py-4">
        <div>
          <Label htmlFor="taking-clients" className="text-[16px] font-semibold">{say('Taking new clients')}</Label>
          <p className="mt-0.5 text-[14px] text-muted-foreground">
            {!listed
              ? <>{say('You are not in the directory yet.')}{' '}<Link to="/therapist?view=settings#discoverability" className="font-semibold text-forest underline underline-offset-4">{say('List me')}</Link></>
              : taking ? say('People can find you') : say('New people can join your waitlist')}
          </p>
        </div>
        <Switch id="taking-clients" checked={taking} onCheckedChange={(v) => void setTaking(v)} />
      </div>

      <nav aria-label={say('Your profile')}>
        <ul className="grid grid-cols-2 gap-3">
          {rows.map(({ key, value }) => (
            <li key={key}>
              <Link
                to={`/therapist?view=profile&section=${key}`}
                className="flex h-full min-h-[96px] flex-col rounded-[22px] border border-card-border bg-card px-4 py-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="text-[16px] font-semibold leading-snug text-foreground">{titles[key]}</span>{' '}
                <span className={cn('mt-1 line-clamp-2 min-h-5 text-[15px] leading-snug', value === '' ? 'font-semibold text-forest dark:text-foreground' : 'text-muted-foreground')}>
                  {value === '' ? say('Add') : value}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      </div>
    </div>
  );
}
