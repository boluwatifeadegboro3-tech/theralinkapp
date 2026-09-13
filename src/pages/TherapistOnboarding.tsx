import { useState, useEffect, useMemo, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Check, Stethoscope, ShieldCheck, Globe, Sparkles,
  Loader2, Info, BookOpen, Video, Briefcase, Users, Heart, SkipForward,
} from 'lucide-react';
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
import { LgbtqAffirmingBadge } from '@/components/therapist/LgbtqAffirmingBadge';
import { cn } from '@/lib/utils';
import { usePageMeta } from '@/hooks/usePageMeta';
import { FOCUS_AREAS as FOCUS_AREA_OPTIONS } from '@/lib/therapistFocusAreas';
import {
  BETWEEN_SESSION_OPTIONS,
  REVIEW_CADENCE_OPTIONS,
  type BetweenSessionModel,
  type ReviewCadence,
} from '@/lib/therapistBoundaries';
import { TherapistSubmittedScreen } from '@/components/therapist/onboarding/SubmittedScreen';
import { SplashScreen } from '@/components/SplashScreen';

// ────────────────────────────── options ──────────────────────────────
const TITLES = ['Dr', 'Mr', 'Ms', 'Mx', 'Other'];
// Same clinical vocabulary as TherapistSignup.tsx's MODALITIES — this form
// asks for a single "primary" modality rather than a multi-select, but the
// options offered should be the same recognized terms either way.
const MODALITIES = ['CBT', 'DBT', 'ACT', 'EMDR', 'Psychodynamic', 'Person-centred', 'Integrative', 'Trauma-informed', 'Other'];
const CHALLENGES = ['Admin & notes', 'Tracking client progress', 'Client engagement', 'Session prep', 'Other'];
const REFERRAL_SOURCES = ['Search', 'Social media', 'Colleague', 'Conference', 'Other'];
const SESSION_FORMATS: { v: 'in_person' | 'online' | 'both'; l: string }[] = [
  { v: 'in_person', l: 'In person' },
  { v: 'online', l: 'Online' },
  { v: 'both', l: 'Both' },
];
const LANGUAGE_PRESETS = ['English', 'Spanish', 'French', 'German', 'Arabic', 'Mandarin', 'Hindi', 'Portuguese'];
// Theralink is international, so registering bodies are not UK-only.
const ACCREDITATION_BODIES = [
  // UK & Ireland
  'BACP', 'UKCP', 'BPS', 'HCPC', 'BABCP', 'NCPS', 'COSCA', 'IACP', 'PSI',
  // North America
  'APA (US)', 'NBCC (US)', 'ACA (US)', 'AAMFT (US)', 'NASW (US)', 'State licensing board (US)',
  'CPA (Canada)', 'CRPO (Ontario)', 'CCPA (Canada)',
  // Europe
  'EAP (Europe)', 'EFPA (Europe)', 'National psychology board (Europe)',
  // Africa, Middle East, Asia, Oceania, LATAM
  'HPCSA (South Africa)', 'Nigerian Psychological Association', 'CDA / DHA (UAE)',
  'RCI (India)', 'Singapore Register of Psychologists', 'HKPS (Hong Kong)',
  'AHPRA (Australia)', 'PBANZ (New Zealand)', 'NZAC (New Zealand)',
  'Consejo / Colegio de Psicólogos (Latin America)',
  'Other',
];
const FEE_CURRENCIES = ['GBP', 'EUR', 'USD', 'CAD', 'AUD', 'NGN', 'ZAR', 'AED'];
const AVAILABILITY_SLOTS = ['Weekday mornings', 'Weekday afternoons', 'Weekday evenings', 'Weekends'];

const ROLE_KEY = 'theralink_role_intent';

const MILESTONES = [
  { n: 1, label: 'Professional profile', icon: Stethoscope, optional: false, why: 'So your future clients see the real practitioner behind the profile. not a form entry.' },
  { n: 2, label: 'Credential verification', icon: ShieldCheck, optional: false, why: 'Every therapist on Theralink is verified. This step protects clients and protects your reputation.' },
  { n: 3, label: 'Practice profile', icon: Globe, optional: false, why: 'This is how new clients discover you in Find a Therapist. Warm, specific, and honest works best.' },
  { n: 4, label: 'Education & training', icon: BookOpen, optional: true, why: 'A richer picture of your training helps clients find the right fit.' },
  { n: 5, label: 'Media & web', icon: Video, optional: true, why: 'A short intro video and a link to your practice site make profiles convert 3× better.' },
  { n: 6, label: 'Practice details', icon: Briefcase, optional: true, why: 'Session length, cancellation policy, insurance — the everyday details clients look for.' },
  { n: 7, label: 'Client experience', icon: Users, optional: false, why: 'What clients can expect in their first session with you, and how you use Theralink between sessions.' },
  { n: 8, label: 'Inclusivity & specialisation', icon: Heart, optional: true, why: 'Cultural competence and affirming practice help clients feel safe reaching out.' },
  { n: 9, label: 'Review & submit', icon: Check, optional: false, why: "Final look. you're joining a small, quality-led network of clinicians." },
];
const TOTAL_STEPS = 9;

/**
 * Therapist onboarding shell — 4 milestones, single mount, framer-motion
 * transitions. Autosaves per-step to `profiles`. Never celebrates until the
 * therapist is fully approved (SubmittedScreen is calm, not confetti).
 */
export default function TherapistOnboarding() {
  usePageMeta({ title: 'Join Theralink · Therapist onboarding', description: 'Complete your Theralink therapist profile.' });
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);

  // Step 1. Professional profile
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');
  const [modality, setModality] = useState('');
  const [modalityOther, setModalityOther] = useState('');
  const [clientCount, setClientCount] = useState<string>('');
  const [challenges, setChallenges] = useState<string[]>([]);
  const [challengeOther, setChallengeOther] = useState('');
  const [referral, setReferral] = useState('');

  // Step 2. Credentials
  const [accreditationBody, setAccreditationBody] = useState('');
  const [customBody, setCustomBody] = useState(false);
  const [accreditationNumber, setAccreditationNumber] = useState('');
  const [showAccreditation, setShowAccreditation] = useState(true);
  const [yearsExperience, setYearsExperience] = useState('');
  const [qualifications, setQualifications] = useState<string[]>([]);
  const [qualificationInput, setQualificationInput] = useState('');

  // Step 3. Practice profile
  const [displayName, setDisplayName] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [publicModality, setPublicModality] = useState('');
  const [publicRegion, setPublicRegion] = useState('');
  const [publicBio, setPublicBio] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [languages, setLanguages] = useState<string[]>(['English']);
  const [languageInput, setLanguageInput] = useState('');
  const [focusAreas, setFocusAreas] = useState<string[]>([]);
  const [focusAreaInput, setFocusAreaInput] = useState('');
  const addCustomFocusArea = () => {
    const v = focusAreaInput.trim().slice(0, 60);
    if (!v) return;
    setFocusAreas((p) => (p.includes(v) ? p : [...p, v]));
    setFocusAreaInput('');
  };
  const [sessionFormat, setSessionFormat] = useState<'in_person' | 'online' | 'both'>('both');
  const [feeAmount, setFeeAmount] = useState('');
  const [feeCurrency, setFeeCurrency] = useState('GBP');
  const [slidingScale, setSlidingScale] = useState(false);
  const [availability, setAvailability] = useState<string[]>([]);
  const [acceptingClients, setAcceptingClients] = useState(true);

  // Optional milestones 4-8
  // Step 4 · Languages & education
  const [educationDetails, setEducationDetails] = useState('');
  const [additionalCertifications, setAdditionalCertifications] = useState('');
  const [professionalMemberships, setProfessionalMemberships] = useState('');
  // Step 5 · Media & web
  const [introVideoUrl, setIntroVideoUrl] = useState('');
  const [profileBannerUrl, setProfileBannerUrl] = useState('');
  const [practiceWebsite, setPracticeWebsite] = useState('');
  const [socialLinks, setSocialLinks] = useState({ linkedin: '', instagram: '', twitter: '' });
  // Step 6 · Practice details
  const [officeAddress, setOfficeAddress] = useState('');
  const [insuranceAccepted, setInsuranceAccepted] = useState('');
  const [sessionLengthMinutes, setSessionLengthMinutes] = useState('');
  const [cancellationPolicy, setCancellationPolicy] = useState('');
  const [eveningWeekendAvailability, setEveningWeekendAvailability] = useState(false);
  const [accessibilityInfo, setAccessibilityInfo] = useState('');
  const [avgResponseTime, setAvgResponseTime] = useState('');
  const [freeConsultation, setFreeConsultation] = useState(false);
  // Step 7 · Client experience
  const [welcomeMessage, setWelcomeMessage] = useState('');
  const [firstSessionExpectations, setFirstSessionExpectations] = useState('');
  const [treatmentPhilosophy, setTreatmentPhilosophy] = useState('');
  const [betweenSessionModel, setBetweenSessionModel] = useState<BetweenSessionModel | ''>('');
  const [reviewCadence, setReviewCadence] = useState<ReviewCadence | ''>('');
  // Step 8 · Inclusivity & specialisation
  const [lgbtqAffirming, setLgbtqAffirming] = useState(false);
  const [faithBased, setFaithBased] = useState(false);
  const [culturalExpertise, setCulturalExpertise] = useState('');

  // Strict auth gate. the TherapistRouteGate should have routed us here,
  // but we still guard against direct URL access.
  // Strict auth gate. The TherapistRouteGate should have routed us here,
  // but we still guard against direct URL access. We intentionally do NOT
  // redirect based on intent_role — reaching this page is itself an explicit
  // therapist intent (via /become-therapist or the route gate).
  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
  }, [user, authLoading, navigate]);

  // Hydrate from any previously saved profile so therapists never re-type.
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
    if (p.accreditation_body) setAccreditationBody(p.accreditation_body);
    if (p.accreditation_number) setAccreditationNumber(p.accreditation_number);
    if (p.discoverable_show_accreditation != null) setShowAccreditation(p.discoverable_show_accreditation);
    if (p.public_years_experience != null) setYearsExperience(String(p.public_years_experience));
    if (Array.isArray(p.public_qualifications)) setQualifications(p.public_qualifications);
    if (p.between_session_model) setBetweenSessionModel(p.between_session_model);
    if (p.review_cadence) setReviewCadence(p.review_cadence);
    if (p.public_display_name) setDisplayName(p.public_display_name);
    if (p.public_pronouns) setPronouns(p.public_pronouns);
    if (p.public_modality) setPublicModality(p.public_modality);
    if (p.public_region) setPublicRegion(p.public_region);
    if (p.public_bio) setPublicBio(p.public_bio);
    if (p.public_photo_url) setPhotoUrl(p.public_photo_url);
    if (Array.isArray(p.public_languages) && p.public_languages.length) setLanguages(p.public_languages);
    if (Array.isArray(p.public_focus_areas)) setFocusAreas(p.public_focus_areas);
    if (p.public_session_format) setSessionFormat(p.public_session_format);
    if (p.public_fee_amount != null) setFeeAmount(String(p.public_fee_amount));
    if (p.public_fee_currency) setFeeCurrency(p.public_fee_currency);
    if (p.public_sliding_scale != null) setSlidingScale(p.public_sliding_scale);
    if (Array.isArray(p.public_availability)) setAvailability(p.public_availability);
    if (p.public_accepting_clients != null) setAcceptingClients(p.public_accepting_clients);
    // Optional
    if (p.education_details) setEducationDetails(p.education_details);
    if (p.additional_certifications) setAdditionalCertifications(p.additional_certifications);
    if (p.professional_memberships) setProfessionalMemberships(Array.isArray(p.professional_memberships) ? p.professional_memberships.join('\n') : String(p.professional_memberships));
    if (p.intro_video_url) setIntroVideoUrl(p.intro_video_url);
    if (p.profile_banner_url) setProfileBannerUrl(p.profile_banner_url);
    if (p.practice_website) setPracticeWebsite(p.practice_website);
    if (p.social_links && typeof p.social_links === 'object') setSocialLinks({ linkedin: '', instagram: '', twitter: '', ...p.social_links });
    if (p.office_address) setOfficeAddress(p.office_address);
    if (p.insurance_accepted) setInsuranceAccepted(Array.isArray(p.insurance_accepted) ? p.insurance_accepted.join(', ') : String(p.insurance_accepted));
    if (p.session_length_minutes != null) setSessionLengthMinutes(String(p.session_length_minutes));
    if (p.cancellation_policy) setCancellationPolicy(p.cancellation_policy);
    if (p.evening_weekend_availability != null) setEveningWeekendAvailability(p.evening_weekend_availability);
    if (p.accessibility_info) setAccessibilityInfo(p.accessibility_info);
    if (p.avg_response_time) setAvgResponseTime(p.avg_response_time);
    if (p.free_consultation != null) setFreeConsultation(p.free_consultation);
    if (p.welcome_message) setWelcomeMessage(p.welcome_message);
    if (p.first_session_expectations) setFirstSessionExpectations(p.first_session_expectations);
    if (p.treatment_philosophy) setTreatmentPhilosophy(p.treatment_philosophy);
    if (p.lgbtq_affirming != null) setLgbtqAffirming(p.lgbtq_affirming);
    if (p.faith_based != null) setFaithBased(p.faith_based);
    if (p.cultural_expertise) setCulturalExpertise(Array.isArray(p.cultural_expertise) ? p.cultural_expertise.join('\n') : String(p.cultural_expertise));
    setHydrated(true);
  }, [profile, hydrated]);

  // Prefill practice profile from step 1 answers when reaching step 3.
  useEffect(() => {
    if (step !== 3) return;
    setDisplayName((v) => v || [title, name].filter(Boolean).join(' ').trim() || name.trim());
    setPublicModality((v) => v || (modality === 'Other' ? modalityOther.trim() : modality));
  }, [step, title, name, modality, modalityOther]);

  const toggleIn = (list: string[], val: string) =>
    list.includes(val) ? list.filter((x) => x !== val) : [...list, val];

  const handlePhoto = async (file: File) => {
    if (!user) return;
    setPhotoUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'jpg';
      const path = `${user.id}/photo-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
      if (error) { toast({ title: 'Upload failed', description: error.message, variant: 'destructive' }); return; }
      const { data } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
      setPhotoUrl(data.publicUrl);
    } finally {
      setPhotoUploading(false);
    }
  };

  // ─── validation ───
  const step1Valid =
    !!title && name.trim().length > 0 &&
    !!modality && (modality !== 'Other' || modalityOther.trim().length > 0) &&
    clientCount !== '' && Number(clientCount) >= 0 && Number(clientCount) <= 200 &&
    (!challenges.includes('Other') || challengeOther.trim().length > 0) &&
    !!referral;

  const step2Valid =
    accreditationBody.trim().length > 0 &&
    accreditationNumber.trim().length > 0;

  const step3Valid =
    displayName.trim().length > 0 &&
    !!photoUrl &&
    publicModality.trim().length > 0 &&
    publicRegion.trim().length > 0 &&
    publicBio.trim().length >= 10 && publicBio.length <= 280 &&
    languages.length > 0 &&
    focusAreas.length > 0;

  // Clients see "your therapist has not set how they use Theralink" until
  // these two are answered, so the application cannot pass this step without them.
  const step7Valid = !!betweenSessionModel && !!reviewCadence;

  const canNext = useMemo(() => {
    if (step === 1) return step1Valid;
    if (step === 2) return step2Valid;
    if (step === 3) return step3Valid;
    if (step === 7) return step7Valid;
    return true;
  }, [step, step1Valid, step2Valid, step3Valid, step7Valid]);

  // Coerce potentially non-string hydrated values before calling string methods,
  // so a stray null/number from `profiles` can't crash Submit or autosave.
  const s = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));
  const t = (v: unknown): string => s(v).trim();

  // Coerce a free-text field (which the user may fill via textarea or that we may
  // hydrate as an array from Postgres text[]) into a clean string[] for storage.
  const toTextArray = (v: unknown): string[] | null => {
    if (Array.isArray(v)) {
      const arr = v.map((x) => String(x).trim()).filter(Boolean);
      return arr.length ? arr : null;
    }
    if (typeof v === 'string') {
      const arr = v.split(/[\n;]+/).map((s) => s.trim()).filter(Boolean);
      return arr.length ? arr : null;
    }
    return null;
  };

  // Autosave when leaving a step (best-effort, silent).
  const autosave = async () => {
    if (!user) return;
    const finalModality = modality === 'Other' ? t(modalityOther) : modality;
    const payload: Record<string, any> = {};
    if (step >= 1) Object.assign(payload, {
      intent_role: 'therapist',
      nickname: t(name) || undefined,
      professional_title: title || undefined,
      practice_modality: finalModality || undefined,
      current_client_count: clientCount !== '' ? Number(clientCount) : undefined,
      between_session_challenges: challenges.length
        ? challenges.map((c) => (c === 'Other' ? t(challengeOther) : c))
        : undefined,
      referral_source: referral || undefined,
    });
    if (step >= 2) Object.assign(payload, {
      accreditation_body: t(accreditationBody) || undefined,
      accreditation_number: t(accreditationNumber) || undefined,
      discoverable_show_accreditation: showAccreditation,
      public_years_experience: yearsExperience ? Number(yearsExperience) : undefined,
      public_qualifications: toTextArray(qualifications) ?? [],
    });
    if (step >= 3) Object.assign(payload, {
      public_display_name: t(displayName) || undefined,
      public_pronouns: t(pronouns) || undefined,
      public_modality: t(publicModality) || undefined,
      public_region: t(publicRegion) || undefined,
      public_bio: t(publicBio) || undefined,
      public_photo_url: photoUrl || undefined,
      public_languages: languages.length ? languages : undefined,
      public_focus_areas: focusAreas.length ? focusAreas : undefined,
      public_session_format: sessionFormat,
      public_fee_amount: feeAmount ? Number(feeAmount) : undefined,
      public_fee_currency: feeAmount ? feeCurrency : undefined,
      public_sliding_scale: slidingScale,
      public_availability: availability.length ? availability : undefined,
      public_accepting_clients: acceptingClients,
    });
    if (step >= 4) Object.assign(payload, {
      education_details: t(educationDetails) || undefined,
      additional_certifications: t(additionalCertifications) || undefined,
      professional_memberships: toTextArray(professionalMemberships) ?? undefined,
    });
    if (step >= 5) Object.assign(payload, {
      intro_video_url: t(introVideoUrl) || undefined,
      profile_banner_url: t(profileBannerUrl) || undefined,
      practice_website: t(practiceWebsite) || undefined,
      social_links: (socialLinks.linkedin || socialLinks.instagram || socialLinks.twitter) ? socialLinks : undefined,
    });
    if (step >= 6) Object.assign(payload, {
      office_address: t(officeAddress) || undefined,
      insurance_accepted: toTextArray(insuranceAccepted) ?? undefined,
      session_length_minutes: sessionLengthMinutes ? Number(sessionLengthMinutes) : undefined,
      cancellation_policy: t(cancellationPolicy) || undefined,
      evening_weekend_availability: eveningWeekendAvailability,
      accessibility_info: t(accessibilityInfo) || undefined,
      avg_response_time: t(avgResponseTime) || undefined,
      free_consultation: freeConsultation,
    });
    if (step >= 7) Object.assign(payload, {
      between_session_model: betweenSessionModel || undefined,
      review_cadence: reviewCadence || undefined,
      boundaries_configured_at: betweenSessionModel && reviewCadence ? new Date().toISOString() : undefined,
      welcome_message: t(welcomeMessage) || undefined,
      first_session_expectations: t(firstSessionExpectations) || undefined,
      treatment_philosophy: t(treatmentPhilosophy) || undefined,
    });
    if (step >= 8) Object.assign(payload, {
      lgbtq_affirming: lgbtqAffirming,
      faith_based: faithBased,
      cultural_expertise: toTextArray(culturalExpertise) ?? undefined,
    });
    // Strip undefined keys so we don't overwrite existing values with null.
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
    if (Object.keys(payload).length === 0) return;
    try { await supabase.from('profiles').update(payload as any).eq('id', user.id); } catch { /* silent */ }
  };

  const handleContinue = async () => {
    try { await autosave(); } catch (e) { console.error('autosave failed', e); }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSkip = () => {
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      const finalModality = modality === 'Other' ? t(modalityOther) : modality;
      const yrs = parseInt(yearsExperience, 10);
      const fee = parseFloat(feeAmount);
      const update: Record<string, any> = {
        intent_role: 'therapist',
        nickname: t(name),
        professional_title: title,
        practice_modality: finalModality,
        current_client_count: Number(clientCount),
        between_session_challenges: challenges.map((c) => (c === 'Other' ? t(challengeOther) : c)),
        referral_source: referral,
        between_session_model: betweenSessionModel || null,
        review_cadence: reviewCadence || null,
        boundaries_configured_at:
          betweenSessionModel && reviewCadence ? new Date().toISOString() : null,
        onboarding_completed: true,
        // Credentials
        accreditation_body: t(accreditationBody),
        accreditation_number: t(accreditationNumber),
        discoverable_show_accreditation: showAccreditation,
        // Every text[] field goes through toTextArray so a stray string (e.g.
        // legacy row hydrated as text) can never trigger Postgres "malformed
        // array literal" on submit.
        public_qualifications: toTextArray(qualifications) ?? [],
        public_years_experience: Number.isFinite(yrs) && yrs >= 0 ? yrs : null,
        // Practice profile. pending admin approval before going live in Find a Therapist.
        discoverable: false,
        discoverable_status: 'pending',
        discoverable_submitted_at: new Date().toISOString(),
        discoverable_rejection_reason: null,
        public_display_name: t(displayName),
        public_pronouns: t(pronouns) || null,
        public_modality: t(publicModality),
        public_region: t(publicRegion),
        public_bio: t(publicBio),
        public_photo_url: photoUrl,
        public_languages: toTextArray(languages) ?? [],
        public_focus_areas: toTextArray(focusAreas) ?? [],
        public_session_format: sessionFormat,
        public_fee_amount: Number.isFinite(fee) && fee >= 0 ? fee : null,
        public_fee_currency: Number.isFinite(fee) && fee >= 0 ? feeCurrency : null,
        public_sliding_scale: slidingScale,
        public_availability: toTextArray(availability) ?? [],
        public_accepting_clients: acceptingClients,
        // Optional milestones
        education_details: t(educationDetails) || null,
        additional_certifications: t(additionalCertifications) || null,
        professional_memberships: toTextArray(professionalMemberships),
        intro_video_url: t(introVideoUrl) || null,
        profile_banner_url: t(profileBannerUrl) || null,
        practice_website: t(practiceWebsite) || null,
        social_links: (socialLinks.linkedin || socialLinks.instagram || socialLinks.twitter) ? socialLinks : null,
        office_address: t(officeAddress) || null,
        insurance_accepted: toTextArray(insuranceAccepted),
        session_length_minutes: sessionLengthMinutes ? Number(sessionLengthMinutes) : null,
        cancellation_policy: t(cancellationPolicy) || null,
        evening_weekend_availability: eveningWeekendAvailability,
        accessibility_info: t(accessibilityInfo) || null,
        avg_response_time: t(avgResponseTime) || null,
        free_consultation: freeConsultation,
        welcome_message: t(welcomeMessage) || null,
        first_session_expectations: t(firstSessionExpectations) || null,
        treatment_philosophy: t(treatmentPhilosophy) || null,
        lgbtq_affirming: lgbtqAffirming,
        faith_based: faithBased,
        cultural_expertise: toTextArray(culturalExpertise),
      };
      const { error } = await supabase.from('profiles').update(update as any).eq('id', user.id);
      if (error) throw error;

      // Create/refresh the therapist_applications row so admins can review + approve.
      const appPayload = {
        user_id: user.id,
        status: 'pending' as const,
        submitted_at: new Date().toISOString(),
        reviewed_at: null,
        reviewed_by: null,
        rejection_reason: null,
        full_name: t(name) || t(displayName) || null,
        professional_title: title || null,
        license_type: t(accreditationBody) || null,
        license_number: t(accreditationNumber) || null,
        years_experience: Number.isFinite(yrs) && yrs >= 0 ? yrs : null,
        specialties: focusAreas ?? [],
        bio: t(publicBio) || null,
        hourly_rate: Number.isFinite(fee) && fee >= 0 ? fee : null,
        currency: Number.isFinite(fee) && fee >= 0 ? feeCurrency : null,
      };
      const { data: insertedApp, error: appError } = await supabase
        .from('therapist_applications')
        .upsert(appPayload as any, { onConflict: 'user_id' })
        .select('id')
        .maybeSingle();
      if (appError) {
        console.error('therapist_applications upsert failed', appError);
        toast({
          title: 'Application saved with warning',
          description: appError.message ?? 'Admins may not see this yet. please contact support if you don\'t hear back.',
          variant: 'destructive',
        });
      } else {
        // Notify admins (non-blocking). Pass applicationId when we have it, userId as fallback.
        const body: Record<string, string> = { userId: user.id };
        if (insertedApp?.id) body.applicationId = insertedApp.id;
        supabase.functions
          .invoke('notify-admins-therapist-application', { body })
          .catch((e) => console.error('notify-admins-therapist-application failed', e));
      }


      await refreshProfile();
      navigate('/therapist-pending', { replace: true });
    } catch (e: any) {
      console.error('therapist onboarding submit failed', e);
      toast({
        title: "We couldn't submit your profile",
        description: 'Please try again, or contact support if the problem continues.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };


  if (done) return <TherapistSubmittedScreen email={user?.email} />;
  if (authLoading || !user) return <SplashScreen />;

  const activeMilestone = MILESTONES[step - 1];
  const MilestoneIcon = activeMilestone.icon;

  return (
    <div className="min-h-screen bg-background py-8 px-5">
      <div className="max-w-xl mx-auto">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="font-display font-bold text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </div>

        {/* Persistent milestone header */}
        <div className="mb-6">
          <div className="grid grid-cols-9 gap-1 mb-2 max-w-[260px] mx-auto">
            {MILESTONES.map((m) => (
              <div
                key={m.n}
                className={cn(
                  'h-1 rounded-full transition-all duration-500',
                  m.n < step ? 'bg-primary' : m.n === step ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground text-center mt-2">
            Milestone {step} of {TOTAL_STEPS} · <span className="text-foreground">{activeMilestone.label}</span>
            {activeMilestone.optional && <span className="ml-2 text-primary/70">· Optional</span>}
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-card border-[1.5px] border-card-border p-6 md:p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MilestoneIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="eyebrow flex items-center gap-2">
                Milestone {step}
                {activeMilestone.optional && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium">Optional</span>
                )}
              </p>
              <p className="font-display font-light text-xl text-foreground leading-tight">
                {activeMilestone.label}
              </p>
            </div>
          </div>

          <WhyPanel>{activeMilestone.why}</WhyPanel>

          <AnimatePresence mode="wait">
            <motion.div
              key={`step-${step}`}
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="space-y-6 pt-2"
            >
              {step === 1 && (
                <>
                  <Field label="Title *">
                    <Select value={title} onValueChange={setTitle}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        {TITLES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Full name *">
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sarah Johnson" maxLength={80} />
                  </Field>
                  <Field label="Primary modality *">
                    <div className="grid grid-cols-1 gap-2">
                      {MODALITIES.map((m) => (
                        <ChoiceButton key={m} active={modality === m} onClick={() => setModality(m)}>{m}</ChoiceButton>
                      ))}
                    </div>
                    {modality === 'Other' && (
                      <Input className="mt-2" value={modalityOther} onChange={(e) => setModalityOther(e.target.value)} placeholder="e.g. EMDR, Gestalt…" maxLength={60} />
                    )}
                  </Field>
                  <Field label="Current active clients *" hint="Helps us tailor your dashboard. Just an estimate is fine.">
                    <Input type="number" inputMode="numeric" min={0} max={200}
                      value={clientCount} onChange={(e) => setClientCount(e.target.value)} placeholder="e.g. 12" />
                  </Field>
                  <Field label="Biggest challenge between sessions" hint="Optional. Pick one or more.">
                    <div className="flex flex-wrap gap-2">
                      {CHALLENGES.map((c) => {
                        const active = challenges.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setChallenges((p) => toggleIn(p, c))}
                            className={cn(
                              'inline-flex items-center gap-1.5 h-10 px-4 rounded-full border-[1.5px] text-sm font-medium transition-colors',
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
                      <Input className="mt-2" value={challengeOther} onChange={(e) => setChallengeOther(e.target.value)} placeholder="Tell us more" maxLength={80} />
                    )}
                  </Field>
                  <Field label="How did you hear about Theralink? *">
                    <div className="grid grid-cols-1 gap-2">
                      {REFERRAL_SOURCES.map((r) => (
                        <ChoiceButton key={r} active={referral === r} onClick={() => setReferral(r)}>{r}</ChoiceButton>
                      ))}
                    </div>
                  </Field>
                </>
              )}

              {step === 2 && (
                <>
                  <Field label="Accreditation body *" hint="Wherever you practise. choose your local regulator or register.">
                    <Select
                      value={ACCREDITATION_BODIES.includes(accreditationBody) ? accreditationBody : (customBody ? 'Other' : '')}
                      onValueChange={(v) => {
                        setCustomBody(v === 'Other');
                        setAccreditationBody(v === 'Other' ? '' : v);
                      }}
                    >
                      <SelectTrigger><SelectValue placeholder="Select your registering body" /></SelectTrigger>
                      <SelectContent>
                        {ACCREDITATION_BODIES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {customBody && (
                      <Input
                        className="mt-2"
                        value={accreditationBody}
                        onChange={(e) => setAccreditationBody(e.target.value)}
                        placeholder="Type your regulator or register"
                        maxLength={80}
                      />
                    )}
                  </Field>
                  <Field label="Registration number *">
                    <Input value={accreditationNumber} onChange={(e) => setAccreditationNumber(e.target.value)} placeholder="e.g. 123456" maxLength={60} />
                  </Field>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">Show accreditation on my public profile</Label>
                    <Switch checked={showAccreditation} onCheckedChange={setShowAccreditation} />
                  </div>
                  <Field label="Qualifications" hint="Optional but recommended. clients trust listed credentials.">
                    {qualifications.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {qualifications.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setQualifications((p) => p.filter((x) => x !== q))}
                            className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20"
                          >{q} ×</button>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Input value={qualificationInput} onChange={(e) => setQualificationInput(e.target.value)} placeholder="e.g. MSc Counselling Psychology" maxLength={120} />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const v = qualificationInput.trim();
                          if (!v) return;
                          if (!qualifications.includes(v)) setQualifications((p) => [...p, v]);
                          setQualificationInput('');
                        }}
                      >Add</Button>
                    </div>
                  </Field>
                  <Field label="Years of experience" hint="Optional.">
                    <Input type="number" inputMode="numeric" min={0} max={70}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="e.g. 8" />
                  </Field>
                </>
              )}

              {step === 3 && (
                <>
                  <Field label="Profile photo *">
                    {photoUrl && <img src={photoUrl} alt="" className="w-20 h-20 rounded-full object-cover mb-2" />}
                    <div className="flex items-center gap-2">
                      <Input type="file" accept="image/*" disabled={photoUploading}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePhoto(f); }} />
                      {photoUploading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                    </div>
                  </Field>
                  <Field label="Public display name *">
                    <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={120} />
                  </Field>
                  <Field label="Pronouns" hint="Optional.">
                    <Input value={pronouns} onChange={(e) => setPronouns(e.target.value)} placeholder="e.g. she/her, they/them" maxLength={40} />
                  </Field>
                  <Field label="Professional title / modality *">
                    <Input value={publicModality} onChange={(e) => setPublicModality(e.target.value)} placeholder="e.g. Integrative Psychotherapist" />
                  </Field>
                  <Field label="Short bio *" hint={`${publicBio.length}/280 · A warm 1–2 sentence intro.`}>
                    <Textarea
                      value={publicBio}
                      onChange={(e) => setPublicBio(e.target.value.slice(0, 280))}
                      rows={3}
                      placeholder="A warm 1–2 sentence intro so clients know what it's like to work with you."
                    />
                  </Field>
                  <Field label="Location *">
                    <Input value={publicRegion} onChange={(e) => setPublicRegion(e.target.value)} placeholder="e.g. London, UK" />
                  </Field>
                  <Field label="Session format *">
                    <div className="flex gap-1.5">
                      {SESSION_FORMATS.map(({ v, l }) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSessionFormat(v)}
                          className={cn(
                            'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                            sessionFormat === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                          )}
                        >{l}</button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Languages I work in *">
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(new Set([...LANGUAGE_PRESETS, ...languages])).map((lang) => {
                        const on = languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setLanguages((p) => toggleIn(p, lang))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{lang}</button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Input value={languageInput} onChange={(e) => setLanguageInput(e.target.value)} placeholder="Add another language" maxLength={40} />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const v = languageInput.trim();
                          if (!v) return;
                          if (!languages.includes(v)) setLanguages((p) => [...p, v]);
                          setLanguageInput('');
                        }}
                      >Add</Button>
                    </div>
                  </Field>
                  <Field label="Specialties & focus areas *" hint={`${focusAreas.length} selected · at least 1 required. Add your own if it isn't listed.`}>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(new Set([...FOCUS_AREA_OPTIONS, ...focusAreas])).map((fa) => {
                        const on = focusAreas.includes(fa);
                        return (
                          <button
                            key={fa}
                            type="button"
                            onClick={() => setFocusAreas((p) => toggleIn(p, fa))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{fa}</button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2 mt-2">
                      <Input
                        value={focusAreaInput}
                        onChange={(e) => setFocusAreaInput(e.target.value)}
                        placeholder="Add your own focus area…"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { e.preventDefault(); addCustomFocusArea(); }
                        }}
                      />
                      <Button type="button" variant="outline" onClick={addCustomFocusArea} disabled={!focusAreaInput.trim()}>Add</Button>
                    </div>
                  </Field>
                  <Field label="Session fee" hint="Optional.">
                    <div className="flex gap-2">
                      <Select value={feeCurrency} onValueChange={setFeeCurrency}>
                        <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {FEE_CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input type="number" inputMode="decimal" min={0}
                        value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)} placeholder="e.g. 60" />
                    </div>
                    <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border mt-2">
                      <Label className="text-sm">Sliding scale available</Label>
                      <Switch checked={slidingScale} onCheckedChange={setSlidingScale} />
                    </div>
                  </Field>
                  <Field label="Typical availability" hint="Optional.">
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABILITY_SLOTS.map((slot) => {
                        const on = availability.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setAvailability((p) => toggleIn(p, slot))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border-[1.5px]',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{slot}</button>
                        );
                      })}
                    </div>
                  </Field>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">Currently accepting new clients</Label>
                    <Switch checked={acceptingClients} onCheckedChange={setAcceptingClients} />
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <Field label="Education & training" hint="Your degrees, training institutions, and supervision history.">
                    <Textarea rows={4} value={educationDetails} onChange={(e) => setEducationDetails(e.target.value.slice(0, 800))}
                      placeholder="e.g. MSc Counselling Psychology, University of Edinburgh (2016). 2-year clinical placement at NHS Lothian." />
                  </Field>
                  <Field label="Additional certifications" hint="EMDR, IFS, DBT-Linehan intensive, etc.">
                    <Textarea rows={3} value={additionalCertifications} onChange={(e) => setAdditionalCertifications(e.target.value.slice(0, 500))}
                      placeholder="e.g. EMDR Level 2, Certified IFS Practitioner" />
                  </Field>
                  <Field label="Professional memberships">
                    <Textarea rows={2} value={professionalMemberships} onChange={(e) => setProfessionalMemberships(e.target.value.slice(0, 300))}
                      placeholder="e.g. BACP registered member, EMDR Association UK" />
                  </Field>
                </>
              )}

              {step === 5 && (
                <>
                  <Field label="Intro video URL" hint="A 60–90 second video helps clients feel your presence before booking.">
                    <Input value={introVideoUrl} onChange={(e) => setIntroVideoUrl(e.target.value)} placeholder="https://youtube.com/… or https://vimeo.com/…" />
                  </Field>
                  <Field label="Profile banner image URL" hint="Landscape image for the top of your public profile.">
                    <Input value={profileBannerUrl} onChange={(e) => setProfileBannerUrl(e.target.value)} placeholder="https://…" />
                  </Field>
                  <Field label="Practice website">
                    <Input value={practiceWebsite} onChange={(e) => setPracticeWebsite(e.target.value)} placeholder="https://yourpractice.com" />
                  </Field>
                  <Field label="Social links">
                    <div className="space-y-2">
                      <Input value={socialLinks.linkedin} onChange={(e) => setSocialLinks((s) => ({ ...s, linkedin: e.target.value }))} placeholder="LinkedIn URL" />
                      <Input value={socialLinks.instagram} onChange={(e) => setSocialLinks((s) => ({ ...s, instagram: e.target.value }))} placeholder="Instagram URL" />
                      <Input value={socialLinks.twitter} onChange={(e) => setSocialLinks((s) => ({ ...s, twitter: e.target.value }))} placeholder="X / Twitter URL" />
                    </div>
                  </Field>
                </>
              )}

              {step === 6 && (
                <>
                  <Field label="Office address" hint="Shown only if you offer in-person sessions.">
                    <Input value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} placeholder="e.g. 12 Marchmont Rd, Edinburgh EH9 1HR" />
                  </Field>
                  <Field label="Insurance accepted" hint="Comma-separated. Leave blank if private-pay only.">
                    <Input value={insuranceAccepted} onChange={(e) => setInsuranceAccepted(e.target.value)} placeholder="e.g. AXA, Bupa, Vitality" />
                  </Field>
                  <Field label="Typical session length (minutes)">
                    <Input type="number" inputMode="numeric" min={20} max={180}
                      value={sessionLengthMinutes} onChange={(e) => setSessionLengthMinutes(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="e.g. 50" />
                  </Field>
                  <Field label="Cancellation policy">
                    <Textarea rows={3} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value.slice(0, 400))}
                      placeholder="e.g. 24 hours notice required, full fee charged for late cancellations." />
                  </Field>
                  <Field label="Accessibility information">
                    <Textarea rows={2} value={accessibilityInfo} onChange={(e) => setAccessibilityInfo(e.target.value.slice(0, 300))}
                      placeholder="e.g. Step-free access, hearing loop available." />
                  </Field>
                  <Field label="Average response time">
                    <Input value={avgResponseTime} onChange={(e) => setAvgResponseTime(e.target.value)} placeholder="e.g. within 24 hours" maxLength={80} />
                  </Field>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">Evening / weekend sessions available</Label>
                    <Switch checked={eveningWeekendAvailability} onCheckedChange={setEveningWeekendAvailability} />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">Offer a free introductory consultation</Label>
                    <Switch checked={freeConsultation} onCheckedChange={setFreeConsultation} />
                  </div>
                </>
              )}

              {step === 7 && (
                <>
                  <Field
                    label="How do you use Theralink between sessions? (required)"
                    hint="Your clients see this on their dashboard, so they know what to expect."
                  >
                    <div className="space-y-2">
                      {BETWEEN_SESSION_OPTIONS.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => setBetweenSessionModel(o.value)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            betweenSessionModel === o.value
                              ? 'border-primary bg-primary/5'
                              : 'border-card-border hover:border-primary/40'
                          }`}
                        >
                          <p className="text-sm font-medium text-foreground">{o.label}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{o.description}</p>
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="How often will you review what clients share? (required)">
                    <div className="space-y-2">
                      {REVIEW_CADENCE_OPTIONS.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          onClick={() => setReviewCadence(o.value)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            reviewCadence === o.value
                              ? 'border-primary bg-primary/5'
                              : 'border-card-border hover:border-primary/40'
                          }`}
                        >
                          <p className="text-sm font-medium text-foreground">{o.label}</p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">{o.clientCopy}</p>
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Welcome message" hint="The first thing prospective clients read on your profile.">
                    <Textarea rows={3} value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value.slice(0, 400))}
                      placeholder="e.g. Thank you for taking the first step. Reaching out isn't easy — I'm glad you're here." />
                  </Field>
                  <Field label="What to expect in the first session">
                    <Textarea rows={4} value={firstSessionExpectations} onChange={(e) => setFirstSessionExpectations(e.target.value.slice(0, 600))}
                      placeholder="e.g. We'll spend most of the hour getting a picture of what's brought you here, and I'll answer any questions about how I work." />
                  </Field>
                  <Field label="Treatment philosophy">
                    <Textarea rows={4} value={treatmentPhilosophy} onChange={(e) => setTreatmentPhilosophy(e.target.value.slice(0, 600))}
                      placeholder="e.g. I believe therapy works best when it's collaborative, curious, and grounded in the body as well as the mind." />
                  </Field>
                </>
              )}

              {step === 8 && (
                <>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <div>
                      <Label className="text-sm">LGBTQ+ affirming practice</Label>
                      <p className="text-[11px] text-muted-foreground">Displayed as a badge on your public profile.</p>
                    </div>
                    <Switch checked={lgbtqAffirming} onCheckedChange={setLgbtqAffirming} />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <div>
                      <Label className="text-sm">Faith-based / spiritually integrated</Label>
                      <p className="text-[11px] text-muted-foreground">For clients seeking faith-informed therapy.</p>
                    </div>
                    <Switch checked={faithBased} onCheckedChange={setFaithBased} />
                  </div>
                  <Field label="Cultural expertise" hint="Communities you have specific training or lived experience with.">
                    <Textarea rows={3} value={culturalExpertise} onChange={(e) => setCulturalExpertise(e.target.value.slice(0, 400))}
                      placeholder="e.g. South Asian diaspora, first-generation immigrants, mixed-heritage families." />
                  </Field>
                </>
              )}

              {step === 9 && (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    This is exactly how you'll appear in Find a Therapist. Tap any section to edit.
                  </p>
                  <div className="rounded-2xl border border-card-border bg-background p-5 space-y-5">
                    {/* Hero */}
                    <div className="flex items-start gap-4">
                      {photoUrl
                        ? <img src={photoUrl} alt="" className="w-16 h-16 rounded-2xl object-cover" />
                        : <div className="w-16 h-16 rounded-2xl bg-muted" />}
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="font-semibold text-foreground truncate">{displayName || 'Your name'}</p>
                        {pronouns && <p className="text-[11px] text-muted-foreground">{pronouns}</p>}
                        <p className="text-xs text-muted-foreground truncate">{publicModality}</p>
                        <p className="text-xs text-muted-foreground truncate">{publicRegion}</p>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className={cn(
                            'text-[11px] px-2 py-0.5 rounded-full',
                            acceptingClients ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground',
                          )}>
                            {acceptingClients ? 'Accepting new clients' : 'Not currently accepting'}
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded-full border border-card-border text-muted-foreground">
                            {SESSION_FORMATS.find((f) => f.v === sessionFormat)?.l}
                          </span>
                          {lgbtqAffirming && <LgbtqAffirmingBadge compact />}
                        </div>
                      </div>
                      <button type="button" onClick={() => setStep(3)} className="text-xs text-primary hover:underline">Edit</button>
                    </div>

                    <ReviewRow title="About" onEdit={() => setStep(3)}>
                      <p className="text-sm text-foreground whitespace-pre-line">{publicBio || 'Add a short introduction so clients know who you are.'}</p>
                    </ReviewRow>

                    <ReviewRow title="Areas I can help with" onEdit={() => setStep(3)}>
                      {focusAreas.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {focusAreas.map((fa) => (
                            <span key={fa} className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">{fa}</span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No areas added yet.</p>
                      )}
                    </ReviewRow>

                    <ReviewRow title="How I work" onEdit={() => setStep(7)}>
                      <p className="text-sm text-foreground whitespace-pre-line">
                        {treatmentPhilosophy || firstSessionExpectations || 'Add how you work so clients know what to expect.'}
                      </p>
                    </ReviewRow>

                    <ReviewRow title="Credentials" onEdit={() => setStep(2)}>
                      <p className="text-sm text-foreground">
                        {accreditationBody} {accreditationNumber && `· ${accreditationNumber}`}
                        {yearsExperience && ` · ${yearsExperience} yrs`}
                      </p>
                      {qualifications.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">{qualifications.join(' · ')}</p>
                      )}
                    </ReviewRow>

                    <ReviewRow title="Practical information" onEdit={() => setStep(3)}>
                      <p className="text-sm text-foreground">
                        {[
                          feeAmount ? `${feeCurrency} ${feeAmount} per session` : null,
                          slidingScale ? 'Sliding scale available' : null,
                          sessionLengthMinutes ? `${sessionLengthMinutes} minutes` : null,
                          languages.length > 0 ? languages.join(', ') : null,
                        ].filter(Boolean).join(' · ') || 'Add your fee, session length and languages.'}
                      </p>
                    </ReviewRow>

                    <ReviewRow title="Inclusivity & specialisms" onEdit={() => setStep(8)}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {lgbtqAffirming && <LgbtqAffirmingBadge compact />}
                        {faithBased && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">Faith-informed</span>
                        )}
                        {culturalExpertise && (
                          <span className="text-[11px] text-muted-foreground">{culturalExpertise}</span>
                        )}
                        {!lgbtqAffirming && !faithBased && !culturalExpertise && (
                          <span className="text-sm text-muted-foreground">Nothing added yet.</span>
                        )}
                      </div>
                    </ReviewRow>
                  </div>
                  <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                    <Sparkles className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <p className="text-xs text-foreground">
                      When you submit, our clinical review team will verify your credentials. You'll receive an email decision usually within minutes, up to 24 hours.
                    </p>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-3 mt-7 flex-wrap">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} className="flex-1 min-w-[100px]">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            )}
            {activeMilestone.optional && step < TOTAL_STEPS && (
              <Button variant="ghost" onClick={handleSkip} className="flex-1 min-w-[100px]">
                <SkipForward className="h-4 w-4" /> Skip for now
              </Button>
            )}
            {step < TOTAL_STEPS ? (
              <Button variant="hero" onClick={handleContinue} disabled={!canNext} className="flex-1 min-w-[140px]">
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="hero" onClick={handleSubmit} disabled={submitting} className="flex-1 min-w-[160px]">
                {submitting ? (<><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Submitting…</>) : (<>Submit for review <ArrowRight className="h-4 w-4" /></>)}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────── helpers ──────────────────────────────
function WhyPanel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/40 border border-card-border mb-5">
      <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
      <div className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Why we ask · </span>{children}
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ChoiceButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'h-12 rounded-2xl border-[1.5px] text-sm font-medium text-left px-4 transition-colors',
        active ? 'border-primary bg-primary/5 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
      )}
    >
      {children}
    </button>
  );
}

function ReviewRow({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
        <button type="button" onClick={onEdit} className="text-xs text-primary hover:underline">Edit</button>
      </div>
      {children}
    </div>
  );
}
