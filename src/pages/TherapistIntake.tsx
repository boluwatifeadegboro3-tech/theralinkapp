import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
// Confetti removed from onboarding — celebrations reserved for post-approval only.
import { ArrowRight, ArrowLeft, Stethoscope, Sparkles, Check, UserPlus, Mail, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { cn } from '@/lib/utils';
import { usePageMeta } from '@/hooks/usePageMeta';
import { FOCUS_AREAS as FOCUS_AREA_OPTIONS } from '@/lib/therapistFocusAreas';

const TITLES = ['Dr', 'Mr', 'Ms', 'Mx', 'Other'];
const MODALITIES = ['CBT', 'Psychotherapy', 'Counselling', 'Coaching', 'Other'];
const CHALLENGES = ['Admin & notes', 'Tracking client progress', 'Client engagement', 'Session prep', 'Other'];
const REFERRAL_SOURCES = ['Search', 'Social media', 'Colleague', 'Conference', 'Other'];
// Languages, accreditation, schedules, fees etc. are completed later from
// Settings → Discoverability so onboarding stays short and every therapist
// who finishes appears in Find a Therapist immediately.
const SESSION_FORMATS: { v: 'in_person' | 'online' | 'both'; l: string }[] = [
  { v: 'in_person', l: 'In person' },
  { v: 'online', l: 'Online' },
  { v: 'both', l: 'Both' },
];
const LANGUAGE_PRESETS = ['English', 'Spanish', 'French', 'German', 'Arabic', 'Mandarin', 'Hindi', 'Portuguese'];
const ACCREDITATION_BODIES = ['BACP', 'UKCP', 'BPS', 'HCPC', 'BABCP', 'NCS', 'COSCA', 'IACP', 'Other'];
const FEE_CURRENCIES = ['GBP', 'EUR', 'USD', 'CAD', 'AUD', 'NGN', 'ZAR', 'AED'];
const AVAILABILITY_SLOTS = ['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Weekends'];

const ROLE_KEY = 'theralink_role_intent';
const TOTAL = 9;

export default function TherapistIntake() {
  usePageMeta({ title: 'Therapist setup · Theralink', description: 'Quick setup for your Theralink therapist console.' });
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');
  const [modality, setModality] = useState('');
  const [modalityOther, setModalityOther] = useState('');
  const [clientCount, setClientCount] = useState<string>('');
  const [challenges, setChallenges] = useState<string[]>([]);
  const [challengeOther, setChallengeOther] = useState('');
  const [referral, setReferral] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  // Discovery profile is now required during onboarding — every therapist
  // who finishes must have a public, searchable listing.
  const [listing, setListing] = useState({
    public_display_name: '',
    public_photo_url: '',
    public_pronouns: '',
    public_modality: '',
    public_region: '',
    public_bio: '',
    public_languages: ['English'] as string[],
    accreditation_body: '',
    accreditation_number: '',
    discoverable_show_accreditation: true,
    public_qualifications: [] as string[],
    public_years_experience: '' as string,
    public_fee_amount: '' as string,
    public_fee_currency: 'GBP',
    public_sliding_scale: false,
    public_availability: [] as string[],
    public_focus_areas: [] as string[],
    public_session_format: 'both' as 'in_person' | 'online' | 'both',
    public_accepting_clients: true,
  });
  const [photoUploading, setPhotoUploading] = useState(false);
  const [languageInput, setLanguageInput] = useState('');
  const [qualificationInput, setQualificationInput] = useState('');

  // Strict gate — only therapist intent allowed here
  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
    const stored = (profile as any)?.intent_role || localStorage.getItem(ROLE_KEY);
    if (!stored) navigate('/role-select', { replace: true });
    else if (stored === 'client') navigate('/onboarding', { replace: true });
    else if (profile?.onboarding_completed) navigate('/therapist', { replace: true });
  }, [user, profile, authLoading, navigate]);

  // Auto-hydrate from any previously saved answers so therapists never re-type
  // information that's already in their profile. Runs once when profile loads.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (hydrated || !profile) return;
    const p: any = profile;
    if (p.professional_title) setTitle(p.professional_title);
    if (p.nickname) setName(p.nickname);
    if (p.practice_modality) {
      if (MODALITIES.includes(p.practice_modality)) setModality(p.practice_modality);
      else { setModality('Other'); setModalityOther(p.practice_modality); }
    }
    if (typeof p.current_client_count === 'number') setClientCount(String(p.current_client_count));
    if (Array.isArray(p.between_session_challenges) && p.between_session_challenges.length) {
      const known = p.between_session_challenges.filter((c: string) => CHALLENGES.includes(c));
      const other = p.between_session_challenges.find((c: string) => !CHALLENGES.includes(c));
      const next = [...known];
      if (other) { next.push('Other'); setChallengeOther(other); }
      setChallenges(next);
    }
    if (p.referral_source) setReferral(p.referral_source);
    setListing((l) => ({
      ...l,
      public_display_name: p.public_display_name || l.public_display_name,
      public_photo_url: p.public_photo_url || l.public_photo_url,
      public_pronouns: p.public_pronouns || l.public_pronouns,
      public_modality: p.public_modality || l.public_modality,
      public_region: p.public_region || l.public_region,
      public_bio: p.public_bio || l.public_bio,
      public_languages: Array.isArray(p.public_languages) && p.public_languages.length ? p.public_languages : l.public_languages,
      accreditation_body: p.accreditation_body || l.accreditation_body,
      accreditation_number: p.accreditation_number || l.accreditation_number,
      discoverable_show_accreditation: p.discoverable_show_accreditation ?? l.discoverable_show_accreditation,
      public_qualifications: Array.isArray(p.public_qualifications) ? p.public_qualifications : l.public_qualifications,
      public_years_experience: p.public_years_experience != null ? String(p.public_years_experience) : l.public_years_experience,
      public_fee_amount: p.public_fee_amount != null ? String(p.public_fee_amount) : l.public_fee_amount,
      public_fee_currency: p.public_fee_currency || l.public_fee_currency,
      public_sliding_scale: p.public_sliding_scale ?? l.public_sliding_scale,
      public_availability: Array.isArray(p.public_availability) ? p.public_availability : l.public_availability,
      public_focus_areas: Array.isArray(p.public_focus_areas) ? p.public_focus_areas : l.public_focus_areas,
      public_session_format: p.public_session_format || l.public_session_format,
      public_accepting_clients: p.public_accepting_clients ?? l.public_accepting_clients,
    }));
    setHydrated(true);
  }, [profile, hydrated]);

  // Prefill listing display name + modality from earlier intake answers when
  // the therapist reaches the Discovery profile step (now step 7).
  useEffect(() => {
    if (step !== 7) return;
    setListing((l) => ({
      ...l,
      public_display_name: l.public_display_name || [title, name].filter(Boolean).join(' ').trim() || name.trim(),
      public_modality: l.public_modality || (modality === 'Other' ? modalityOther.trim() : modality),
    }));
  }, [step, title, name, modality, modalityOther]);

  const toggleChallenge = (c: string) => {
    setChallenges((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
  };


  const handleListingPhoto = async (file: File) => {
    if (!user) return;
    setPhotoUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/photo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
      if (error) { toast({ title: 'Upload failed', description: error.message, variant: 'destructive' }); return; }
      const { data } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
      setListing((l) => ({ ...l, public_photo_url: data.publicUrl }));
    } finally {
      setPhotoUploading(false);
    }
  };

  // Required fields for a discoverable listing during onboarding. Optional
  // extras (pronouns, qualifications, years, fee, availability) are surfaced
  // in the same step so therapists can complete a full profile in one go.
  const listingValid =
    listing.public_display_name.trim().length > 0 &&
    !!listing.public_photo_url &&
    listing.public_modality.trim().length > 0 &&
    listing.public_region.trim().length > 0 &&
    listing.public_bio.trim().length >= 10 &&
    listing.public_bio.length <= 280 &&
    listing.public_languages.length > 0 &&
    listing.accreditation_body.trim().length > 0 &&
    listing.accreditation_number.trim().length > 0;

  const canNext =
    (step === 1 && !!title && name.trim().length > 0) ||
    (step === 2 && !!modality && (modality !== 'Other' || modalityOther.trim().length > 0)) ||
    (step === 3 && clientCount !== '' && Number(clientCount) >= 0 && Number(clientCount) <= 200) ||
    (step === 4 && challenges.length > 0 && (!challenges.includes('Other') || challengeOther.trim().length > 0)) ||
    (step === 5 && !!referral) ||
    (step === 6 && listing.public_focus_areas.length > 0) ||
    (step === 7 && listingValid) ||
    (step === 8) || // review step — always allowed to proceed to invite
    (step === 9);   // invite step — skip is always allowed

  const sendInviteBestEffort = async (therapistUserId: string) => {
    const email = inviteEmail.trim().toLowerCase();
    if (!email) return;
    try {
      // Mirror the existing therapist invite flow: look up the email and
      // create a pending therapist_clients row. If the client doesn't yet
      // have an account, we silently no-op — the therapist can re-send later.
      const { data: profileData } = await supabase
        .rpc('lookup_profile_by_email', { _email: email });
      if (profileData && profileData.length > 0) {
        const foundId = (profileData as any)[0].id as string;
        await supabase.from('therapist_clients').insert({
          therapist_user_id: therapistUserId,
          client_user_id: foundId,
          status: 'pending',
        } as any);
      } else {
        // Stash as an external client so it shows in the dashboard as
        // "invite pending" once they accept.
        await supabase.from('external_clients').insert({
          therapist_user_id: therapistUserId,
          display_name: inviteName.trim() || email.split('@')[0],
          email,
        } as any);
      }
    } catch {
      // Swallow — onboarding completion must not be blocked by invite errors.
    }
  };

  const handleSubmit = async (opts: { sendInvite: boolean }) => {
    if (!user) return;
    setSubmitting(true);
    try {
      const finalModality = modality === 'Other' ? modalityOther.trim() : modality;
      const baseUpdate: Record<string, any> = {
        intent_role: 'therapist',
        nickname: name.trim(),
        professional_title: title,
        practice_modality: finalModality,
        current_client_count: Number(clientCount),
        between_session_challenges: challenges.map((c) => (c === 'Other' ? challengeOther.trim() : c)),
        referral_source: referral,
        onboarding_completed: true,
        dismissed_first_client_prompt: opts.sendInvite,
      };

      // Discovery profile is mandatory in onboarding — every therapist who
      // finishes appears immediately in Find a Therapist.
      if (listingValid) {
        const yrs = parseInt(listing.public_years_experience, 10);
        const fee = parseFloat(listing.public_fee_amount);
        Object.assign(baseUpdate, {
          discoverable: true,
          discoverable_status: 'approved',
          discoverable_submitted_at: new Date().toISOString(),
          discoverable_rejection_reason: null,
          public_display_name: listing.public_display_name.trim(),
          public_modality: listing.public_modality.trim(),
          public_region: listing.public_region.trim(),
          public_bio: listing.public_bio.trim(),
          public_photo_url: listing.public_photo_url,
          public_languages: listing.public_languages,
          accreditation_body: listing.accreditation_body.trim(),
          accreditation_number: listing.accreditation_number.trim(),
          discoverable_show_accreditation: listing.discoverable_show_accreditation,
          public_focus_areas: listing.public_focus_areas,
          public_session_format: listing.public_session_format,
          public_accepting_clients: listing.public_accepting_clients,
          public_pronouns: listing.public_pronouns.trim() || null,
          public_qualifications: listing.public_qualifications,
          public_years_experience: Number.isFinite(yrs) && yrs >= 0 ? yrs : null,
          public_fee_amount: Number.isFinite(fee) && fee >= 0 ? fee : null,
          public_fee_currency: Number.isFinite(fee) && fee >= 0 ? listing.public_fee_currency : null,
          public_sliding_scale: listing.public_sliding_scale,
          public_availability: listing.public_availability,
        });
      }

      const { error } = await supabase
        .from('profiles')
        .update(baseUpdate as any)
        .eq('id', user.id);
      if (error) throw error;

      if (opts.sendInvite) {
        await sendInviteBestEffort(user.id);
      }

      await refreshProfile();
      setDone(true);

      const colors = ['#4a7c6a', '#b8975a', '#1e3a2f'];
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 }, colors });

      setTimeout(() => navigate('/therapist-signup'), 2200);
    } catch (e: any) {
      toast({ title: 'Could not save', description: e.message ?? 'Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center mb-6">
          <Sparkles className="h-9 w-9 text-primary" />
        </div>
        <h1 className="font-display font-light text-3xl text-foreground tracking-tight">
          Welcome, <em className="text-gold not-italic italic">{title} {name.split(' ')[0]}</em>
        </h1>
        <p className="text-muted-foreground mt-3 max-w-sm">
          Your console is ready. Taking you in now…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-5">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="font-display font-bold text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </div>

        {/* Progress */}
        <div className="mb-8 space-y-2">
          <div className="flex gap-1">
            {Array.from({ length: TOTAL }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'flex-1 h-1.5 rounded-full transition-all duration-500',
                  i < step ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground text-center">Step {step} of {TOTAL}</p>
        </div>

        <div className="rounded-3xl bg-card border-[1.5px] border-card-border p-6 md:p-7">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Stethoscope className="h-5 w-5 text-primary" />
            </div>
            <p className="eyebrow">Therapist setup</p>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  What's your <em className="text-gold not-italic italic">name</em> and title?
                </h2>
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Select value={title} onValueChange={setTitle}>
                    <SelectTrigger className="h-11"><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>
                      {TITLES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Full name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sarah Johnson" maxLength={80} />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  What type of <em className="text-gold not-italic italic">therapy</em> do you practise?
                </h2>
                <div className="grid grid-cols-1 gap-2">
                  {MODALITIES.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModality(m)}
                      className={cn(
                        'h-12 rounded-2xl border-[1.5px] text-sm font-medium font-sans text-left px-4 transition-colors',
                        modality === m ? 'border-primary bg-primary/5 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                {modality === 'Other' && (
                  <div className="space-y-2">
                    <Label>Tell us more</Label>
                    <Input value={modalityOther} onChange={(e) => setModalityOther(e.target.value)} placeholder="e.g. EMDR, Gestalt…" maxLength={60} />
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="s3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  How many <em className="text-gold not-italic italic">clients</em> are you currently seeing?
                </h2>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={200}
                  value={clientCount}
                  onChange={(e) => setClientCount(e.target.value)}
                  placeholder="e.g. 12"
                />
                <p className="text-xs text-muted-foreground">Helps us tailor your dashboard.</p>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  Biggest <em className="text-gold not-italic italic">challenge</em> between sessions?
                </h2>
                <p className="text-xs text-muted-foreground">Pick one or more.</p>
                <div className="flex flex-wrap gap-2">
                  {CHALLENGES.map((c) => {
                    const active = challenges.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleChallenge(c)}
                        className={cn(
                          'inline-flex items-center gap-1.5 h-10 px-4 rounded-full border-[1.5px] text-sm font-medium font-sans transition-colors',
                          active ? 'border-primary bg-primary/10 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5 text-primary" />}
                        {c}
                      </button>
                    );
                  })}
                </div>
                {challenges.includes('Other') && (
                  <div className="space-y-2">
                    <Label>Tell us more</Label>
                    <Input
                      value={challengeOther}
                      onChange={(e) => setChallengeOther(e.target.value)}
                      placeholder="e.g. Insurance paperwork…"
                      maxLength={80}
                    />
                  </div>
                )}
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="s5" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  How did you <em className="text-gold not-italic italic">hear</em> about Theralink?
                </h2>
                <div className="grid grid-cols-1 gap-2">
                  {REFERRAL_SOURCES.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReferral(r)}
                      className={cn(
                        'h-12 rounded-2xl border-[1.5px] text-sm font-medium font-sans text-left px-4 transition-colors',
                        referral === r ? 'border-primary bg-primary/5 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div key="s6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  Your <em className="text-gold not-italic italic">specialties</em> & areas of expertise
                </h2>
                <p className="text-sm text-muted-foreground">
                  Pick everything you genuinely work with. Clients use these to find you in the Find a Therapist directory.
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {FOCUS_AREA_OPTIONS.map((fa) => {
                    const on = listing.public_focus_areas.includes(fa);
                    return (
                      <button
                        key={fa}
                        type="button"
                        onClick={() => setListing((l) => ({
                          ...l,
                          public_focus_areas: on
                            ? l.public_focus_areas.filter((x) => x !== fa)
                            : [...l.public_focus_areas, fa],
                        }))}
                        className={cn(
                          'text-xs px-3 py-1.5 rounded-full border-[1.5px] transition-colors',
                          on
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'bg-card text-foreground border-card-border hover:border-primary/40'
                        )}
                      >
                        {fa}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {listing.public_focus_areas.length} selected · at least 1 required
                </p>
              </motion.div>
            )}

            {step === 7 && (
              <motion.div key="s7" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Globe className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                    Your <em className="text-gold not-italic italic">Discovery</em> profile
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  This is how new clients see you on the public Find a Therapist page. Fill in everything that matters to clients — you can refine any of this later from Settings.
                </p>

                <div className="space-y-4 pt-2 border-t border-card-border">
                  <div className="space-y-1.5">
                    <Label>Profile photo *</Label>
                    {listing.public_photo_url && (
                      <img src={listing.public_photo_url} alt="" className="w-20 h-20 rounded-full object-cover" />
                    )}
                    <Input
                      type="file"
                      accept="image/*"
                      disabled={photoUploading}
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleListingPhoto(f); }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="l-name">Public display name *</Label>
                    <Input
                      id="l-name"
                      value={listing.public_display_name}
                      onChange={(e) => setListing((l) => ({ ...l, public_display_name: e.target.value }))}
                      maxLength={120}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="l-pron">Pronouns <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <Input
                      id="l-pron"
                      value={listing.public_pronouns}
                      onChange={(e) => setListing((l) => ({ ...l, public_pronouns: e.target.value }))}
                      placeholder="e.g. she/her, they/them"
                      maxLength={40}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="l-mod">Professional title / modality *</Label>
                    <Input
                      id="l-mod"
                      value={listing.public_modality}
                      onChange={(e) => setListing((l) => ({ ...l, public_modality: e.target.value }))}
                      placeholder="e.g. Integrative Psychotherapist"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="l-bio">Short bio *</Label>
                    <Textarea
                      id="l-bio"
                      value={listing.public_bio}
                      onChange={(e) => setListing((l) => ({ ...l, public_bio: e.target.value.slice(0, 280) }))}
                      maxLength={280}
                      rows={3}
                      placeholder="A warm 1–2 sentence intro so clients know what it's like to work with you."
                    />
                    <p className="text-[11px] text-muted-foreground text-right">{listing.public_bio.length}/280</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="l-region">Location *</Label>
                    <Input
                      id="l-region"
                      value={listing.public_region}
                      onChange={(e) => setListing((l) => ({ ...l, public_region: e.target.value }))}
                      placeholder="e.g. London, UK"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Session format *</Label>
                    <div className="flex gap-1.5">
                      {SESSION_FORMATS.map(({ v, l }) => {
                        const on = listing.public_session_format === v;
                        return (
                          <button
                            key={v}
                            type="button"
                            onClick={() => setListing((cur) => ({ ...cur, public_session_format: v }))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{l}</button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Languages */}
                  <div className="space-y-1.5">
                    <Label>Languages I work in *</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(new Set([...LANGUAGE_PRESETS, ...listing.public_languages])).map((lang) => {
                        const on = listing.public_languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() =>
                              setListing((cur) => ({
                                ...cur,
                                public_languages: on
                                  ? cur.public_languages.filter((x) => x !== lang)
                                  : [...cur.public_languages, lang],
                              }))
                            }
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{lang}</button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Input
                        value={languageInput}
                        onChange={(e) => setLanguageInput(e.target.value)}
                        placeholder="Add another language"
                        maxLength={40}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const v = languageInput.trim();
                          if (!v) return;
                          if (!listing.public_languages.includes(v)) {
                            setListing((cur) => ({ ...cur, public_languages: [...cur.public_languages, v] }));
                          }
                          setLanguageInput('');
                        }}
                      >Add</Button>
                    </div>
                  </div>

                  {/* Accreditation */}
                  <div className="space-y-1.5">
                    <Label htmlFor="l-acc-body">Accreditation body *</Label>
                    <Select
                      value={listing.accreditation_body}
                      onValueChange={(v) => setListing((l) => ({ ...l, accreditation_body: v }))}
                    >
                      <SelectTrigger id="l-acc-body"><SelectValue placeholder="Select your registering body" /></SelectTrigger>
                      <SelectContent>
                        {ACCREDITATION_BODIES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="l-acc-num">Registration number *</Label>
                    <Input
                      id="l-acc-num"
                      value={listing.accreditation_number}
                      onChange={(e) => setListing((l) => ({ ...l, accreditation_number: e.target.value }))}
                      placeholder="e.g. 123456"
                      maxLength={60}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">Show accreditation on my public profile</Label>
                    <Switch
                      checked={listing.discoverable_show_accreditation}
                      onCheckedChange={(v) => setListing((l) => ({ ...l, discoverable_show_accreditation: v }))}
                    />
                  </div>

                  {/* Qualifications */}
                  <div className="space-y-1.5">
                    <Label>Qualifications <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    {listing.public_qualifications.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {listing.public_qualifications.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setListing((cur) => ({ ...cur, public_qualifications: cur.public_qualifications.filter((x) => x !== q) }))}
                            className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                          >{q} ×</button>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Input
                        value={qualificationInput}
                        onChange={(e) => setQualificationInput(e.target.value)}
                        placeholder="e.g. MSc Counselling Psychology"
                        maxLength={120}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const v = qualificationInput.trim();
                          if (!v) return;
                          if (!listing.public_qualifications.includes(v)) {
                            setListing((cur) => ({ ...cur, public_qualifications: [...cur.public_qualifications, v] }));
                          }
                          setQualificationInput('');
                        }}
                      >Add</Button>
                    </div>
                  </div>

                  {/* Years of experience */}
                  <div className="space-y-1.5">
                    <Label htmlFor="l-yrs">Years of experience <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <Input
                      id="l-yrs"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={70}
                      value={listing.public_years_experience}
                      onChange={(e) => setListing((l) => ({ ...l, public_years_experience: e.target.value.replace(/[^0-9]/g, '') }))}
                      placeholder="e.g. 8"
                    />
                  </div>

                  {/* Session fee */}
                  <div className="space-y-1.5">
                    <Label>Session fee <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <div className="flex gap-2">
                      <Select
                        value={listing.public_fee_currency}
                        onValueChange={(v) => setListing((l) => ({ ...l, public_fee_currency: v }))}
                      >
                        <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {FEE_CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        value={listing.public_fee_amount}
                        onChange={(e) => setListing((l) => ({ ...l, public_fee_amount: e.target.value }))}
                        placeholder="e.g. 60"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border mt-2">
                      <Label className="text-sm">Sliding scale available</Label>
                      <Switch
                        checked={listing.public_sliding_scale}
                        onCheckedChange={(v) => setListing((l) => ({ ...l, public_sliding_scale: v }))}
                      />
                    </div>
                  </div>

                  {/* Availability */}
                  <div className="space-y-1.5">
                    <Label>Typical availability <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABILITY_SLOTS.map((slot) => {
                        const on = listing.public_availability.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() =>
                              setListing((cur) => ({
                                ...cur,
                                public_availability: on
                                  ? cur.public_availability.filter((x) => x !== slot)
                                  : [...cur.public_availability, slot],
                              }))
                            }
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{slot}</button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">Currently accepting new clients</Label>
                    <Switch
                      checked={listing.public_accepting_clients}
                      onCheckedChange={(v) => setListing((l) => ({ ...l, public_accepting_clients: v }))}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 8 && (
              <motion.div key="s8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Check className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                    Review your <em className="text-gold not-italic italic">profile</em>
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  This is what clients will see in Find a Therapist. Tap any section to edit.
                </p>

                <div className="rounded-2xl border border-card-border bg-card p-5 space-y-4">
                  <div className="flex items-center gap-4">
                    {listing.public_photo_url ? (
                      <img src={listing.public_photo_url} alt="" className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-muted" />
                    )}
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{listing.public_display_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{listing.public_modality}</p>
                      <p className="text-xs text-muted-foreground truncate">{listing.public_region}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(7)}
                      className="ml-auto text-xs text-primary hover:underline"
                    >Edit</button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">About</p>
                      <button type="button" onClick={() => setStep(7)} className="text-xs text-primary hover:underline">Edit</button>
                    </div>
                    <p className="text-sm text-foreground mt-1">{listing.public_bio}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Specialties</p>
                      <button type="button" onClick={() => setStep(6)} className="text-xs text-primary hover:underline">Edit</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {listing.public_focus_areas.map((fa) => (
                        <span key={fa} className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">{fa}</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Sessions</p>
                      <p className="text-sm text-foreground mt-1">
                        {SESSION_FORMATS.find((f) => f.v === listing.public_session_format)?.l} · {listing.public_accepting_clients ? 'Accepting clients' : 'Not accepting'}
                      </p>
                    </div>
                    <button type="button" onClick={() => setStep(7)} className="text-xs text-primary hover:underline">Edit</button>
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground text-center">
                  You can refine any of this — qualifications, fees, languages, availability — any time from Settings → Discoverability.
                </p>
              </motion.div>
            )}

            {step === 9 && (
              <motion.div key="s9" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <UserPlus className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                    Add your <em className="text-gold not-italic italic">first client</em>
                  </h2>
                </div>
                <p className="text-sm text-muted-foreground">
                  Takes 30 seconds. They'll see your invite in their app — you can change everything later.
                </p>
                <div className="space-y-2">
                  <Label>Client first name <span className="text-muted-foreground font-normal">(optional)</span></Label>
                  <Input
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="e.g. Sarah"
                    maxLength={40}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Client email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="client@example.com"
                      className="pl-9"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Don't have one yet? You can skip this and invite from your dashboard anytime.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3 mt-7">
            {step > 1 && step < TOTAL && (
              <Button variant="outline" onClick={() => setStep(step - 1)} className="flex-1">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            )}
            {step < TOTAL ? (
              <Button variant="hero" onClick={() => setStep(step + 1)} disabled={!canNext} className="flex-1">
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex-1 space-y-2">
                <Button
                  variant="hero"
                  onClick={() => handleSubmit({ sendInvite: inviteEmail.trim().length > 0 })}
                  disabled={submitting}
                  className="w-full"
                >
                  {submitting
                    ? 'Setting up…'
                    : inviteEmail.trim().length > 0
                      ? 'Send invite & enter console'
                      : 'Enter console'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
                {inviteEmail.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleSubmit({ sendInvite: false })}
                    disabled={submitting}
                    className="block mx-auto text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
                  >
                    Skip for now
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Next: complete your professional credentials so clients can find you.
        </p>
      </div>
    </div>
  );
}
