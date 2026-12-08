import { readGuestTherapistDraft, writeGuestTherapistDraft, clearGuestTherapistDraft, missingTherapistItems } from '@/lib/guestTherapistOnboarding';
import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect, useMemo, useRef, ReactNode } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Stethoscope, ShieldCheck, Globe, Info, BookOpen, Video, Briefcase, Users, Heart, IdCard } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import type { TablesInsert } from '@/integrations/supabase/types';
import { useToast } from '@/hooks/use-toast';
import { useTherapistApplicationStatus } from '@/hooks/useTherapistApplicationStatus';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { THERAPIST_AGREEMENT_VERSION } from '@/lib/legalVersion';
import { cn } from '@/lib/utils';
import { usePageMeta } from '@/hooks/usePageMeta';
import stepCredentialsPhoto from '@/assets/therapist-step-credentials.jpg';
import stepPracticePhoto from '@/assets/therapist-step-practice.jpg';
import stepOnlinePhoto from '@/assets/therapist-step-online.jpg';
import stepSessionPhoto from '@/assets/landing-session-portrait.webp';
import stepForestPhoto from '@/assets/landing-forest.webp';
import stepValleyPhoto from '@/assets/home-valley.webp';
import stepRiverPhoto from '@/assets/auth-misty-river.webp';
import stepHeroForestPhoto from '@/assets/landing-hero-forest.webp';

/** One calm photo per application step, so each step feels distinct. */
const STEP_PHOTOS = [
  stepPracticePhoto,
  stepCredentialsPhoto,
  stepOnlinePhoto,
  stepSessionPhoto,
  stepForestPhoto,
  stepValleyPhoto,
  stepRiverPhoto,
  stepHeroForestPhoto,
  stepPracticePhoto,
];
import { FOCUS_AREAS as FOCUS_AREA_OPTIONS } from '@/lib/therapistFocusAreas';
import { CURRENCY_CODES, detectDefaultCurrency } from '@/lib/currencyUtils';
import {
  resolveBetweenSessionOptions,
  resolveReviewCadenceOptions,
  type BetweenSessionModel,
  type ReviewCadence,
} from '@/lib/therapistBoundaries';
import { SplashScreen } from '@/components/SplashScreen';

// ────────────────────────────── options ──────────────────────────────
const TITLES = ['Dr', 'Mr', 'Ms', 'Mx', 'Other'];
const MODALITIES = ['CBT', 'DBT', 'ACT', 'EMDR', 'Psychodynamic', 'Person-centred', 'Integrative', 'Trauma-informed', 'Other'];
function getChallenges(tr: TFunction): string[] {
  return tr('onboarding.arrays.challenges', { returnObjects: true }) as string[];
}
function getReferralSources(tr: TFunction): string[] {
  return tr('onboarding.arrays.referralSources', { returnObjects: true }) as string[];
}
function getSessionFormats(tr: TFunction): { v: 'in_person' | 'online' | 'both'; l: string }[] {
  return tr('onboarding.arrays.sessionFormats', { returnObjects: true }) as { v: 'in_person' | 'online' | 'both'; l: string }[];
}
function getAvailabilitySlots(tr: TFunction): string[] {
  return tr('onboarding.arrays.availabilitySlots', { returnObjects: true }) as string[];
}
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
const ROLE_KEY = 'theralink_role_intent';

const MILESTONE_ICONS = [Stethoscope, ShieldCheck, Globe, BookOpen, Video, Briefcase, Users, Heart, Check];
const MILESTONE_OPTIONAL = [false, false, false, false, true, true, false, true, false];
function getMilestones(tr: TFunction) {
  const translated = tr('onboarding.milestones', { returnObjects: true }) as { label: string; why: string }[];
  return translated.map((m, i) => ({
    n: i + 1,
    label: m.label,
    icon: MILESTONE_ICONS[i],
    optional: MILESTONE_OPTIONAL[i],
    why: m.why,
  }));
}
const TOTAL_STEPS = 9;
const STAGES = [
  { key: 'about', fallback: 'About you', steps: [1] },
  { key: 'credentials', fallback: 'Credentials', steps: [2] },
  { key: 'practice', fallback: 'Your practice', steps: [3, 4, 5] },
  { key: 'clients', fallback: 'How you work', steps: [6, 7, 8] },
  { key: 'review', fallback: 'Review', steps: [9] },
];

/**
 * Therapist onboarding shell — 4 milestones, single mount, framer-motion
 * transitions. Autosaves per-step to `profiles`. Never celebrates until the
 * therapist is fully approved — on submit, this hands off to the
 * realtime-subscribed TherapistPending screen rather than celebrating here.
 */
export default function TherapistOnboarding() {
  const { t: tr } = useTranslation('therapist');
  const BETWEEN_SESSION_OPTIONS = useMemo(() => resolveBetweenSessionOptions(tr), [tr]);
  const REVIEW_CADENCE_OPTIONS = useMemo(() => resolveReviewCadenceOptions(tr), [tr]);
  usePageMeta({ title: tr('onboarding.meta.title'), description: tr('onboarding.meta.description') });
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { status: therapistAppStatus, loading: therapistAppStatusLoading } = useTherapistApplicationStatus(user?.id);

  const MILESTONES = useMemo(() => getMilestones(tr), [tr]);
  const CHALLENGES = useMemo(() => getChallenges(tr), [tr]);
  // The free-text "Other" option is the last entry in every locale's list, so match it by position, not by its English label.
  const CHALLENGE_OTHER = CHALLENGES[CHALLENGES.length - 1];
  const REFERRAL_SOURCES = useMemo(() => getReferralSources(tr), [tr]);
  const SESSION_FORMATS = useMemo(() => getSessionFormats(tr), [tr]);
  const AVAILABILITY_SLOTS = useMemo(() => getAvailabilitySlots(tr), [tr]);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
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
  const [govIdPath, setGovIdPath] = useState<string | null>(null);
  const [isUploadingGovId, setIsUploadingGovId] = useState(false);
  const [agreementAccepted, setAgreementAccepted] = useState(false);

  // Step 3. Practice profile
  const [displayName, setDisplayName] = useState('');
  const [pronouns, setPronouns] = useState('');
  const [publicModality, setPublicModality] = useState('');
  const [publicRegion, setPublicRegion] = useState('');
  const [publicBio, setPublicBio] = useState('');
  const [howIWork, setHowIWork] = useState('');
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
  const [feeCurrency, setFeeCurrency] = useState(() => detectDefaultCurrency());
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

  const answers = { title, name, modality, modalityOther, clientCount, challenges, challengeOther, referral, accreditationBody, customBody, accreditationNumber, showAccreditation, yearsExperience, qualifications, qualificationInput, agreementAccepted, displayName, pronouns, publicModality, publicRegion, publicBio, howIWork, languages, languageInput, focusAreas, focusAreaInput, sessionFormat, feeAmount, feeCurrency, slidingScale, availability, acceptingClients, educationDetails, additionalCertifications, professionalMemberships, introVideoUrl, profileBannerUrl, practiceWebsite, socialLinks, officeAddress, insuranceAccepted, sessionLengthMinutes, cancellationPolicy, eveningWeekendAvailability, accessibilityInfo, avgResponseTime, freeConsultation, welcomeMessage, firstSessionExpectations, treatmentPhilosophy, betweenSessionModel, reviewCadence, lgbtqAffirming, faithBased, culturalExpertise };
  const guest = !user;
  const draftOwner = useRef<string | null>(null);
  const adoptedDraft = useRef(false);
  const [draftReady, setDraftReady] = useState(false);
  const [adopted, setAdopted] = useState(false);
  useEffect(() => {
    if (authLoading || (user && !profile)) return;
    const owner = user?.id ?? 'guest';
    if (draftOwner.current === owner) return;
    draftOwner.current = owner;
    const draft = readGuestTherapistDraft(answers);
    if (draft) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- adopts the on-device draft (external storage) once per account owner
      if (draft.answers.title !== undefined) setTitle(draft.answers.title);
      if (draft.answers.name !== undefined) setName(draft.answers.name);
      if (draft.answers.modality !== undefined) setModality(draft.answers.modality);
      if (draft.answers.modalityOther !== undefined) setModalityOther(draft.answers.modalityOther);
      if (draft.answers.clientCount !== undefined) setClientCount(draft.answers.clientCount);
      if (draft.answers.challenges !== undefined) setChallenges(draft.answers.challenges);
      if (draft.answers.challengeOther !== undefined) setChallengeOther(draft.answers.challengeOther);
      if (draft.answers.referral !== undefined) setReferral(draft.answers.referral);
      if (draft.answers.accreditationBody !== undefined) setAccreditationBody(draft.answers.accreditationBody);
      if (draft.answers.customBody !== undefined) setCustomBody(draft.answers.customBody);
      if (draft.answers.accreditationNumber !== undefined) setAccreditationNumber(draft.answers.accreditationNumber);
      if (draft.answers.showAccreditation !== undefined) setShowAccreditation(draft.answers.showAccreditation);
      if (draft.answers.yearsExperience !== undefined) setYearsExperience(draft.answers.yearsExperience);
      if (draft.answers.qualifications !== undefined) setQualifications(draft.answers.qualifications);
      if (draft.answers.qualificationInput !== undefined) setQualificationInput(draft.answers.qualificationInput);
      if (draft.answers.agreementAccepted !== undefined) setAgreementAccepted(draft.answers.agreementAccepted);
      if (draft.answers.displayName !== undefined) setDisplayName(draft.answers.displayName);
      if (draft.answers.pronouns !== undefined) setPronouns(draft.answers.pronouns);
      if (draft.answers.publicModality !== undefined) setPublicModality(draft.answers.publicModality);
      if (draft.answers.publicRegion !== undefined) setPublicRegion(draft.answers.publicRegion);
      if (draft.answers.publicBio !== undefined) setPublicBio(draft.answers.publicBio);
      if (draft.answers.howIWork !== undefined) setHowIWork(draft.answers.howIWork);
      if (draft.answers.languages !== undefined) setLanguages(draft.answers.languages);
      if (draft.answers.languageInput !== undefined) setLanguageInput(draft.answers.languageInput);
      if (draft.answers.focusAreas !== undefined) setFocusAreas(draft.answers.focusAreas);
      if (draft.answers.focusAreaInput !== undefined) setFocusAreaInput(draft.answers.focusAreaInput);
      if (draft.answers.sessionFormat !== undefined) setSessionFormat(draft.answers.sessionFormat);
      if (draft.answers.feeAmount !== undefined) setFeeAmount(draft.answers.feeAmount);
      if (draft.answers.feeCurrency !== undefined) setFeeCurrency(draft.answers.feeCurrency);
      if (draft.answers.slidingScale !== undefined) setSlidingScale(draft.answers.slidingScale);
      if (draft.answers.availability !== undefined) setAvailability(draft.answers.availability);
      if (draft.answers.acceptingClients !== undefined) setAcceptingClients(draft.answers.acceptingClients);
      if (draft.answers.educationDetails !== undefined) setEducationDetails(draft.answers.educationDetails);
      if (draft.answers.additionalCertifications !== undefined) setAdditionalCertifications(draft.answers.additionalCertifications);
      if (draft.answers.professionalMemberships !== undefined) setProfessionalMemberships(draft.answers.professionalMemberships);
      if (draft.answers.introVideoUrl !== undefined) setIntroVideoUrl(draft.answers.introVideoUrl);
      if (draft.answers.profileBannerUrl !== undefined) setProfileBannerUrl(draft.answers.profileBannerUrl);
      if (draft.answers.practiceWebsite !== undefined) setPracticeWebsite(draft.answers.practiceWebsite);
      if (draft.answers.socialLinks !== undefined) setSocialLinks(draft.answers.socialLinks);
      if (draft.answers.officeAddress !== undefined) setOfficeAddress(draft.answers.officeAddress);
      if (draft.answers.insuranceAccepted !== undefined) setInsuranceAccepted(draft.answers.insuranceAccepted);
      if (draft.answers.sessionLengthMinutes !== undefined) setSessionLengthMinutes(draft.answers.sessionLengthMinutes);
      if (draft.answers.cancellationPolicy !== undefined) setCancellationPolicy(draft.answers.cancellationPolicy);
      if (draft.answers.eveningWeekendAvailability !== undefined) setEveningWeekendAvailability(draft.answers.eveningWeekendAvailability);
      if (draft.answers.accessibilityInfo !== undefined) setAccessibilityInfo(draft.answers.accessibilityInfo);
      if (draft.answers.avgResponseTime !== undefined) setAvgResponseTime(draft.answers.avgResponseTime);
      if (draft.answers.freeConsultation !== undefined) setFreeConsultation(draft.answers.freeConsultation);
      if (draft.answers.welcomeMessage !== undefined) setWelcomeMessage(draft.answers.welcomeMessage);
      if (draft.answers.firstSessionExpectations !== undefined) setFirstSessionExpectations(draft.answers.firstSessionExpectations);
      if (draft.answers.treatmentPhilosophy !== undefined) setTreatmentPhilosophy(draft.answers.treatmentPhilosophy);
      if (draft.answers.betweenSessionModel !== undefined) setBetweenSessionModel(draft.answers.betweenSessionModel);
      if (draft.answers.reviewCadence !== undefined) setReviewCadence(draft.answers.reviewCadence);
      if (draft.answers.lgbtqAffirming !== undefined) setLgbtqAffirming(draft.answers.lgbtqAffirming);
      if (draft.answers.faithBased !== undefined) setFaithBased(draft.answers.faithBased);
      if (draft.answers.culturalExpertise !== undefined) setCulturalExpertise(draft.answers.culturalExpertise);
      if (user) {
        adoptedDraft.current = true;
        // Uploads and agreement are completed/reconfirmed under the new account.
        setAgreementAccepted(false);
        const missing = missingTherapistItems({ ...answers, ...draft.answers, agreementAccepted: false, govIdPath: '', photoUrl: '' }, false, CHALLENGE_OTHER);
        setStep(missing[0]?.step ?? 9);
        clearGuestTherapistDraft();
        setAdopted(true);
      } else setStep(draft.step);
    }
    setDraftReady(true);
    // One-time adoption per identity; editable answers must not retrigger hydration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id, profile]);
  useEffect(() => {
    if (draftReady && !authLoading && guest) writeGuestTherapistDraft(answers, step);
  }, [draftReady, authLoading, guest, step, ...Object.values(answers)]);
  const createAccount = () => {
    writeGuestTherapistDraft(answers, 9);
    try { localStorage.setItem(ROLE_KEY, 'therapist'); } catch { /* blocked storage */ }
    navigate('/auth?mode=signup&redirect=%2Ftherapist%2Fonboarding');
  };

  // An approved or already-pending applicant has no business re-submitting
  // this wizard: an approved therapist's upsert would be silently dropped by
  // RLS (their row's status can't move backward from 'approved'), and a
  // pending one's resubmission is pointless noise for reviewers. Route both
  // to the screen that already represents their real state instead. Only a
  // rejected or first-time (no row yet) applicant may render the wizard.
  useEffect(() => {
    if (authLoading || !draftReady || (user && therapistAppStatusLoading)) return;
    if (therapistAppStatus === 'approved') { navigate('/therapist', { replace: true }); return; }
    if (therapistAppStatus === 'pending') { navigate('/therapist-pending', { replace: true }); return; }
  }, [user, authLoading, therapistAppStatus, therapistAppStatusLoading, navigate]);

  // Hydrate from any previously saved profile so therapists never re-type.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    if (hydrated || !profile) return;
    if (adoptedDraft.current || readGuestTherapistDraft(answers)) { setHydrated(true); return; }
    const p: any = profile;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of editable local form state from async-loaded profile data; the fields must stay independently editable afterward, so this can't be derived purely during render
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
      if (other) { next.push(CHALLENGE_OTHER); setChallengeOther(other); }
      setChallenges(next);
    }
    if (p.referral_source) setReferral(p.referral_source);
    if (p.accreditation_body) setAccreditationBody(p.accreditation_body);
    if (p.accreditation_number) setAccreditationNumber(p.accreditation_number);
    if (p.government_id_url) setGovIdPath(p.government_id_url);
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
    if (p.therapist_how_i_work_pending || p.therapist_how_i_work) setHowIWork(p.therapist_how_i_work_pending || p.therapist_how_i_work);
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
  }, [profile, hydrated, CHALLENGES, CHALLENGE_OTHER]);

  // Prefill practice profile from step 1 answers when reaching step 3.
  useEffect(() => {
    if (step !== 3) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prefills editable fields from earlier step answers only if not already set (functional updater preserves user edits); can't be derived purely during render since these stay independently editable afterward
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
      if (error) { toast({ title: tr('onboarding.uploadFailedTitle'), description: error.message, variant: 'destructive' }); return; }
      const { data } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
      setPhotoUrl(data.publicUrl);
    } finally {
      setPhotoUploading(false);
    }
  };

  const uploadGovId = async (file: File) => {
    if (!user) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: tr('onboarding.step2.govIdTooLargeTitle'), description: tr('onboarding.step2.govIdTooLargeDesc'), variant: 'destructive' });
      return;
    }
    setIsUploadingGovId(true);
    try {
      const path = `${user.id}/gov_id_${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('therapist-credentials').upload(path, file, { upsert: true });
      if (error) { toast({ title: tr('onboarding.uploadFailedTitle'), description: error.message, variant: 'destructive' }); return; }
      setGovIdPath(path);
    } finally {
      setIsUploadingGovId(false);
    }
  };

  const requiredItems = missingTherapistItems({ ...answers, govIdPath, photoUrl }, guest, CHALLENGE_OTHER);
  const canNext = MILESTONE_OPTIONAL[step - 1] || !requiredItems.some(item => item.step === step);
  const missingNow = requiredItems.filter(item => item.step === step).map(item => item.label);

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

  // `availability` holds the person's picks from AVAILABILITY_SLOTS, stored
  // as the translated label text — so matching has to go by position in that
  // same (locale-specific) array, never the English string, or a pick made
  // in any language but English would never match here. Expands the 4 broad
  // categories (weekday mornings/afternoons/evenings, weekends) into the
  // day→slot grid profiles.availability_windows and the public profile page
  // actually render, which nothing wrote into before this — "Weekends" has
  // no time-of-day of its own, so it fills in all three slots for Sat/Sun
  // rather than guessing one.
  const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri'];
  const WEEKEND_KEYS = ['sat', 'sun'];
  const expandAvailabilityWindows = (selected: string[], slotLabels: string[]): Record<string, string[]> => {
    const windows: Record<string, string[]> = {};
    const add = (days: string[], slot: string) => {
      for (const day of days) windows[day] = [...(windows[day] ?? []), slot];
    };
    if (selected.includes(slotLabels[0])) add(WEEKDAY_KEYS, 'morning');
    if (selected.includes(slotLabels[1])) add(WEEKDAY_KEYS, 'afternoon');
    if (selected.includes(slotLabels[2])) add(WEEKDAY_KEYS, 'evening');
    if (selected.includes(slotLabels[3])) { add(WEEKEND_KEYS, 'morning'); add(WEEKEND_KEYS, 'afternoon'); add(WEEKEND_KEYS, 'evening'); }
    return windows;
  };

  // Autosave when leaving a step (best-effort, silent).
  const autosave = async (all = false) => {
    if (!user) return;
    const finalModality = modality === 'Other' ? t(modalityOther) : modality;
    const payload: Record<string, any> = {};
    if (all || step >= 1) Object.assign(payload, {
      intent_role: 'therapist',
      nickname: t(name) || undefined,
      professional_title: title || undefined,
      practice_modality: finalModality || undefined,
      current_client_count: clientCount !== '' ? Number(clientCount) : undefined,
      between_session_challenges: challenges.length
        ? challenges.map((c) => (c === CHALLENGE_OTHER ? t(challengeOther) : c))
        : undefined,
      referral_source: referral || undefined,
    });
    if (all || step >= 2) Object.assign(payload, {
      accreditation_body: t(accreditationBody) || undefined,
      accreditation_number: t(accreditationNumber) || undefined,
      discoverable_show_accreditation: showAccreditation,
      public_years_experience: yearsExperience ? Number(yearsExperience) : undefined,
      public_qualifications: toTextArray(qualifications) ?? [],
      government_id_url: govIdPath || undefined,
    });
    if (all || step >= 3) Object.assign(payload, {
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
      therapist_how_i_work: howIWork.trim() || undefined,
      public_availability: availability.length ? availability : undefined,
      availability_windows: availability.length ? expandAvailabilityWindows(availability, AVAILABILITY_SLOTS) : undefined,
      public_accepting_clients: acceptingClients,
    });
    if (all || step >= 4) Object.assign(payload, {
      education_details: t(educationDetails) || undefined,
      additional_certifications: t(additionalCertifications) || undefined,
      professional_memberships: toTextArray(professionalMemberships) ?? undefined,
    });
    if (all || step >= 5) Object.assign(payload, {
      intro_video_url: t(introVideoUrl) || undefined,
      profile_banner_url: t(profileBannerUrl) || undefined,
      practice_website: t(practiceWebsite) || undefined,
      social_links: (socialLinks.linkedin || socialLinks.instagram || socialLinks.twitter) ? socialLinks : undefined,
    });
    if (all || step >= 6) Object.assign(payload, {
      office_address: t(officeAddress) || undefined,
      insurance_accepted: toTextArray(insuranceAccepted) ?? undefined,
      session_length_minutes: sessionLengthMinutes ? Number(sessionLengthMinutes) : undefined,
      cancellation_policy: t(cancellationPolicy) || undefined,
      evening_weekend_availability: eveningWeekendAvailability,
      accessibility_info: t(accessibilityInfo) || undefined,
      avg_response_time: t(avgResponseTime) || undefined,
      free_consultation: freeConsultation,
    });
    if (all || step >= 7) Object.assign(payload, {
      between_session_model: betweenSessionModel || undefined,
      review_cadence: reviewCadence || undefined,
      boundaries_configured_at: betweenSessionModel && reviewCadence ? new Date().toISOString() : undefined,
      welcome_message: t(welcomeMessage) || undefined,
      first_session_expectations: t(firstSessionExpectations) || undefined,
      treatment_philosophy: t(treatmentPhilosophy) || undefined,
    });
    if (all || step >= 8) Object.assign(payload, {
      lgbtq_affirming: lgbtqAffirming,
      faith_based: faithBased,
      cultural_expertise: toTextArray(culturalExpertise) ?? undefined,
    });
    // Strip undefined keys so we don't overwrite existing values with null.
    Object.keys(payload).forEach((k) => payload[k] === undefined && delete payload[k]);
    if (Object.keys(payload).length === 0) return;
    try { await supabase.from('profiles').update(payload as any).eq('id', user.id); } catch { /* silent */ }
  };

  useEffect(() => {
    if (!adopted || !user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot: consume the adopted-draft marker before saving it to the server
    setAdopted(false);
    void autosave(true);
    // Save every adopted stage, including answers beyond the missing uploads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adopted, user?.id]);

  const handleContinue = async () => {
    try { await autosave(); } catch (e) { console.error('autosave failed', e); }
    setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!user || requiredItems.length > 0) return;
    setSubmitting(true);
    try {
      const finalModality = modality === 'Other' ? t(modalityOther) : modality;
      const yrs = parseInt(yearsExperience, 10);
      const fee = parseFloat(feeAmount);

      // Create/refresh the therapist_applications row FIRST — this is the
      // operation that can legitimately fail (a DB trigger rejecting a
      // missing required field, an RLS gap, etc.), and profiles.onboarding_
      // completed must never flip to true for a therapist applicant unless
      // this actually succeeded: that flag alone is what lets
      // RequireOnboarding wave someone through to the ordinary client
      // dashboard, which is exactly the bug this ordering closes.
      const appPayload: TablesInsert<'therapist_applications'> = {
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
        government_id_url: govIdPath,
        years_experience: Number.isFinite(yrs) && yrs >= 0 ? yrs : null,
        specialties: focusAreas ?? [],
        bio: t(publicBio) || null,
        hourly_rate: Number.isFinite(fee) && fee >= 0 ? fee : null,
        currency: Number.isFinite(fee) && fee >= 0 ? feeCurrency : null,
        pronouns: t(pronouns) || null,
        languages: toTextArray(languages) ?? [],
        session_formats: sessionFormat ? [sessionFormat] : [],
        office_address: t(officeAddress) || null,
        insurance_accepted: toTextArray(insuranceAccepted),
        session_length_minutes: sessionLengthMinutes ? Number(sessionLengthMinutes) : null,
        cancellation_policy: t(cancellationPolicy) || null,
        evening_availability: eveningWeekendAvailability,
        weekend_availability: eveningWeekendAvailability,
        response_time_hours: null,
        free_consultation: freeConsultation,
        welcome_message: t(welcomeMessage) || null,
        first_session_expectations: t(firstSessionExpectations) || null,
        treatment_philosophy: t(treatmentPhilosophy) || null,
        lgbtq_affirming: lgbtqAffirming,
        faith_based: faithBased,
        cultural_expertise: toTextArray(culturalExpertise),
        education: t(educationDetails) || null,
        additional_certifications: t(additionalCertifications) || null,
        memberships: t(professionalMemberships) || null,
        intro_video_url: t(introVideoUrl) || null,
        banner_url: t(profileBannerUrl) || null,
        website: t(practiceWebsite) || null,
        social_links: (socialLinks.linkedin || socialLinks.instagram || socialLinks.twitter) ? socialLinks : null,
        sliding_scale: slidingScale,
        headshot_url: photoUrl || null,
        availability_windows: expandAvailabilityWindows(availability, AVAILABILITY_SLOTS),
      };
      const { data: insertedApp, error: appError } = await supabase
        .from('therapist_applications')
        .upsert(appPayload, { onConflict: 'user_id' })
        .select('id')
        .maybeSingle();
      if (appError) throw appError;

      const update: Record<string, any> = {
        intent_role: 'therapist',
        nickname: t(name),
        professional_title: title,
        practice_modality: finalModality,
        current_client_count: Number(clientCount),
        between_session_challenges: challenges.map((c) => (c === CHALLENGE_OTHER ? t(challengeOther) : c)),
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
        government_id_url: govIdPath,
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
        therapist_how_i_work: howIWork.trim() || null,
        public_availability: toTextArray(availability) ?? [],
        availability_windows: expandAvailabilityWindows(availability, AVAILABILITY_SLOTS),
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

      try {
        await (supabase as any).from('legal_acceptances').insert({
          user_id: user.id,
          kind: 'therapist_agreement',
          version: THERAPIST_AGREEMENT_VERSION,
        });
      } catch {
        // Best-effort compliance record — never block a successful application submit on this.
      }

      // Notify admins (non-blocking). Pass applicationId when we have it, userId as fallback.
      const notifyBody: Record<string, string> = { userId: user.id };
      if (insertedApp?.id) notifyBody.applicationId = insertedApp.id;
      supabase.functions
        .invoke('notify-admins-therapist-application', { body: notifyBody })
        .catch((e) => console.error('notify-admins-therapist-application failed', e));

      await refreshProfile();
      navigate('/therapist-pending', { replace: true });
    } catch (e: any) {
      console.error('therapist onboarding submit failed', e);
      toast({
        title: tr('onboarding.couldNotSubmitTitle'),
        description: tr('onboarding.couldNotSubmitDesc'),
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };


  if (authLoading || !draftReady || (user && therapistAppStatusLoading)) return <SplashScreen />;
  // The effect above is already navigating away — never flash the wizard
  // underneath it.
  if (therapistAppStatus === 'approved' || therapistAppStatus === 'pending') return <SplashScreen />;

  const activeMilestone = MILESTONES[step - 1];
  const MilestoneIcon = activeMilestone.icon;

  return (
    <div className="min-h-screen bg-background lg:flex">
      {/* Desktop-only photo panel, same real photo already used on the
          Apply-to-be-a-Therapist page so the two connected flows share one
          visual thread. Mobile keeps today's single-column card wizard
          untouched. */}
      <div className="relative hidden lg:block w-[460px] shrink-0 overflow-hidden lg:sticky lg:top-0 lg:h-screen">
        <AnimatePresence mode="sync">
          <motion.img
            key={`photo-${step}`}
            src={STEP_PHOTOS[step - 1] ?? stepPracticePhoto}
            alt=""
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-8">
          <p className="text-xs uppercase tracking-[0.14em] text-background/80">{tr('onboarding.milestoneLabel', { step })}</p>
          <p className="mt-1 font-display text-2xl text-background">{MILESTONES[step - 1]?.label}</p>
        </div>
      </div>
      <div className="flex-1 py-8 px-5 lg:flex lg:items-center lg:justify-center">
      <div className="max-w-xl mx-auto w-full">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </div>

        {/* Persistent milestone header */}
        <div className="mb-6">
          {/* Five plain stages so the application feels short; the fine
              bar underneath still shows each of the nine milestones. */}
          <ol className="mx-auto mb-4 grid max-w-md grid-cols-5 gap-1" aria-label={tr('onboarding.stagesAria', { defaultValue: 'Application stages' })}>
            {STAGES.map((stage, i) => {
              const current = stage.steps.includes(step);
              const done = step > stage.steps[stage.steps.length - 1];
              return (
                <li key={stage.key} className="flex flex-col items-center gap-1.5 text-center" aria-current={current ? 'step' : undefined}>
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition-colors duration-500',
                      done ? 'border-primary bg-primary text-primary-foreground' : current ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground',
                    )}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
                  </span>
                  <span className={cn('text-[11px] leading-tight', current ? 'font-medium text-foreground' : 'text-muted-foreground')}>
                    {tr(`onboarding.stages.${stage.key}`, { defaultValue: stage.fallback })}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="grid grid-cols-9 gap-1 mb-2 max-w-[260px] mx-auto" aria-hidden>
            {MILESTONES.map((m) => (
              <div
                key={m.n}
                className={cn(
                  'h-1 rounded-full transition-all duration-500',
                  m.n <= step ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground text-center mt-2">
            {tr('onboarding.milestoneProgress', { step, total: TOTAL_STEPS })} <span className="text-foreground">{activeMilestone.label}</span>
            {activeMilestone.optional && <span className="ml-2 text-primary/70">· {tr('onboarding.optional')}</span>}
          </p>
          <p className="text-[11px] text-primary/80 text-center mt-1">
            {tr('onboarding.progressSaved', { defaultValue: 'Your progress is saved' })}
          </p>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-3xl bg-card border border-card-border">
        <div className="relative h-28 overflow-hidden lg:hidden" aria-hidden>
          <AnimatePresence mode="sync">
            <motion.img
              key={`m-photo-${step}`}
              src={STEP_PHOTOS[step - 1] ?? stepPracticePhoto}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
        </div>
        <div className="p-6 md:p-7">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <MilestoneIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="eyebrow flex items-center gap-2">
                {tr('onboarding.milestoneLabel', { step })}
                {activeMilestone.optional && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium">{tr('onboarding.optional')}</span>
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
                  <Field label={tr('onboarding.step1.titleLabel')}>
                    <Select value={title} onValueChange={setTitle}>
                      <SelectTrigger><SelectValue placeholder={tr('onboarding.step1.selectPlaceholder')} /></SelectTrigger>
                      <SelectContent>
                        {TITLES.map((ti) => <SelectItem key={ti} value={ti}>{ti}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label={tr('onboarding.step1.fullNameLabel')}>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={tr('onboarding.step1.fullNamePlaceholder')} maxLength={80} />
                  </Field>
                  <Field label={tr('onboarding.step1.primaryModalityLabel')}>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {MODALITIES.map((m) => (
                        <ChoiceButton key={m} active={modality === m} onClick={() => setModality(m)}>{m}</ChoiceButton>
                      ))}
                    </div>
                    {modality === 'Other' && (
                      <Input className="mt-2" value={modalityOther} onChange={(e) => setModalityOther(e.target.value)} placeholder={tr('onboarding.step1.modalityOtherPlaceholder')} maxLength={60} />
                    )}
                  </Field>
                  <Field label={tr('onboarding.step1.clientCountLabel')} hint={tr('onboarding.step1.clientCountHint')}>
                    <Input type="number" inputMode="numeric" min={0} max={200}
                      value={clientCount} onChange={(e) => setClientCount(e.target.value)} placeholder={tr('onboarding.step1.clientCountPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step1.challengeLabel')} hint={tr('onboarding.step1.challengeHint')}>
                    <div className="flex flex-wrap gap-2">
                      {CHALLENGES.map((c) => {
                        const active = challenges.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setChallenges((p) => toggleIn(p, c))}
                            className={cn(
                              'inline-flex items-center gap-1.5 h-10 px-4 rounded-full border text-sm font-medium transition-colors',
                              active ? 'border-primary bg-primary/10 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                            )}
                          >
                            {active && <Check className="h-3.5 w-3.5 text-primary" />}
                            {c}
                          </button>
                        );
                      })}
                    </div>
                    {challenges.includes(CHALLENGE_OTHER) && (
                      <Input className="mt-2" value={challengeOther} onChange={(e) => setChallengeOther(e.target.value)} placeholder={tr('onboarding.step1.challengeOtherPlaceholder')} maxLength={80} />
                    )}
                  </Field>
                  <Field label={tr('onboarding.step1.referralLabel')}>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {REFERRAL_SOURCES.map((r) => (
                        <ChoiceButton key={r} active={referral === r} onClick={() => setReferral(r)}>{r}</ChoiceButton>
                      ))}
                    </div>
                  </Field>
                </>
              )}

              {step === 2 && (
                <>
                  <Field label={tr('onboarding.step2.accreditationBodyLabel')} hint={tr('onboarding.step2.accreditationBodyHint')}>
                    <Select
                      value={ACCREDITATION_BODIES.includes(accreditationBody) ? accreditationBody : (customBody ? 'Other' : '')}
                      onValueChange={(v) => {
                        setCustomBody(v === 'Other');
                        setAccreditationBody(v === 'Other' ? '' : v);
                      }}
                    >
                      <SelectTrigger><SelectValue placeholder={tr('onboarding.step2.accreditationBodyPlaceholder')} /></SelectTrigger>
                      <SelectContent>
                        {ACCREDITATION_BODIES.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {customBody && (
                      <Input
                        className="mt-2"
                        value={accreditationBody}
                        onChange={(e) => setAccreditationBody(e.target.value)}
                        placeholder={tr('onboarding.step2.accreditationBodyCustomPlaceholder')}
                        maxLength={80}
                      />
                    )}
                  </Field>
                  <Field label={tr('onboarding.step2.registrationNumberLabel')}>
                    <Input value={accreditationNumber} onChange={(e) => setAccreditationNumber(e.target.value)} placeholder={tr('onboarding.step2.registrationNumberPlaceholder')} maxLength={60} />
                  </Field>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">{tr('onboarding.step2.showAccreditationLabel')}</Label>
                    <Switch checked={showAccreditation} onCheckedChange={setShowAccreditation} />
                  </div>
                  <Field label={tr('onboarding.step2.qualificationsLabel')} hint={tr('onboarding.step2.qualificationsHint')}>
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
                      <Input value={qualificationInput} onChange={(e) => setQualificationInput(e.target.value)} placeholder={tr('onboarding.step2.qualificationsPlaceholder')} maxLength={120} />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const v = qualificationInput.trim();
                          if (!v) return;
                          if (!qualifications.includes(v)) setQualifications((p) => [...p, v]);
                          setQualificationInput('');
                        }}
                      >{tr('onboarding.step2.add')}</Button>
                    </div>
                  </Field>
                  <Field label={tr('onboarding.step2.yearsExperienceLabel')} hint={tr('onboarding.step2.yearsExperienceHint')}>
                    <Input type="number" inputMode="numeric" min={0} max={70}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder={tr('onboarding.step2.yearsExperiencePlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step2.govIdLabel')} hint={tr('onboarding.step2.govIdHint')}>
                    {guest ? <p className="text-sm text-muted-foreground">You'll add this right after creating your account</p> : <>
                    <label className="flex items-center justify-center gap-2 h-11 border border-dashed border-card-border rounded-lg cursor-pointer hover:bg-muted/40 text-sm">
                      <IdCard className="h-4 w-4" />
                      {isUploadingGovId
                        ? tr('onboarding.step2.govIdUploading')
                        : govIdPath
                        ? tr('onboarding.step2.govIdReplace')
                        : tr('onboarding.step2.govIdUpload')}
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,image/jpeg,image/png"
                        disabled={isUploadingGovId}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadGovId(f); e.target.value = ''; }}
                      />
                    </label>
                    </>}
                  </Field>
                  <div className="flex items-start gap-3 p-3 rounded-lg border border-card-border">
                    <Checkbox
                      id="agreement-accepted"
                      checked={agreementAccepted}
                      onCheckedChange={(v) => setAgreementAccepted(Boolean(v))}
                      className="mt-0.5 shrink-0"
                    />
                    <label htmlFor="agreement-accepted" className="text-sm text-foreground leading-relaxed cursor-pointer">
                      {tr('onboarding.step2.agreementCheckboxPrefix')}{' '}
                      <Link to="/therapist-agreement" target="_blank" className="text-primary hover:underline">
                        {tr('onboarding.step2.agreementLinkText')}
                      </Link>
                    </label>
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <Field label={tr('onboarding.step3.photoLabel')}>
                    {guest ? <p className="text-sm text-muted-foreground">You'll add this right after creating your account</p> : <>
                    {photoUrl && <img src={photoUrl} alt="" className="w-20 h-20 rounded-full object-cover mb-2" />}
                    <div className="flex items-center gap-2">
                      <Input type="file" accept="image/*" disabled={photoUploading}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePhoto(f); }} />
                      {photoUploading && <BrandLoader className="h-4 w-4 animate-spin text-muted-foreground" />}
                    </div>
                    </>}
                  </Field>
                  <Field label={tr('onboarding.step3.displayNameLabel')}>
                    <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={120} />
                  </Field>
                  <Field label={tr('onboarding.step3.pronounsLabel')} hint={tr('onboarding.step3.pronounsHint')}>
                    <Input value={pronouns} onChange={(e) => setPronouns(e.target.value)} placeholder={tr('onboarding.step3.pronounsPlaceholder')} maxLength={40} />
                  </Field>
                  <Field label={tr('onboarding.step3.titleModalityLabel')}>
                    <Input value={publicModality} onChange={(e) => setPublicModality(e.target.value)} placeholder={tr('onboarding.step3.titleModalityPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step3.bioLabel')} hint={tr('onboarding.step3.bioHint', { count: publicBio.length })}>
                    <Textarea
                      value={publicBio}
                      onChange={(e) => setPublicBio(e.target.value.slice(0, 280))}
                      rows={3}
                      placeholder={tr('onboarding.step3.bioPlaceholder')}
                    />
                  </Field>
                  <Field label={tr('onboarding.step3.howIWorkLabel', 'What therapy with you feels like')} hint={tr('onboarding.step3.howIWorkHint', 'Plain English for clients: how sessions run and what you will work on together. {{count}}/500', { count: howIWork.length })}>
                    <Textarea
                      value={howIWork}
                      onChange={(e) => setHowIWork(e.target.value.slice(0, 500))}
                      rows={3}
                      placeholder={tr('onboarding.step3.howIWorkPlaceholder', 'For example: we will untangle repeating thoughts together and practise one small tool you can use between sessions.')}
                    />
                  </Field>
                  <Field label={tr('onboarding.step3.locationLabel')}>
                    <Input value={publicRegion} onChange={(e) => setPublicRegion(e.target.value)} placeholder={tr('onboarding.step3.locationPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step3.sessionFormatLabel')}>
                    <div className="flex gap-1.5">
                      {SESSION_FORMATS.map(({ v, l }) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setSessionFormat(v)}
                          className={cn(
                            'text-xs px-3 py-1.5 rounded-full border',
                            sessionFormat === v ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                          )}
                        >{l}</button>
                      ))}
                    </div>
                  </Field>
                  <Field label={tr('onboarding.step3.languagesLabel')}>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(new Set([...LANGUAGE_PRESETS, ...languages])).map((lang) => {
                        const on = languages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setLanguages((p) => toggleIn(p, lang))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{lang}</button>
                        );
                      })}
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Input value={languageInput} onChange={(e) => setLanguageInput(e.target.value)} placeholder={tr('onboarding.step3.addLanguagePlaceholder')} maxLength={40} />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          const v = languageInput.trim();
                          if (!v) return;
                          if (!languages.includes(v)) setLanguages((p) => [...p, v]);
                          setLanguageInput('');
                        }}
                      >{tr('onboarding.step2.add')}</Button>
                    </div>
                  </Field>
                  <Field label={tr('onboarding.step3.focusAreasLabel')} hint={tr('onboarding.step3.focusAreasHint', { count: focusAreas.length })}>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.from(new Set([...FOCUS_AREA_OPTIONS, ...focusAreas])).map((fa) => {
                        const on = focusAreas.includes(fa);
                        return (
                          <button
                            key={fa}
                            type="button"
                            onClick={() => setFocusAreas((p) => toggleIn(p, fa))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border',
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
                        placeholder={tr('onboarding.step3.focusAreaPlaceholder')}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') { e.preventDefault(); addCustomFocusArea(); }
                        }}
                      />
                      <Button type="button" variant="outline" onClick={addCustomFocusArea} disabled={!focusAreaInput.trim()}>{tr('onboarding.step2.add')}</Button>
                    </div>
                  </Field>
                  <Field label={tr('onboarding.step3.feeLabel')} hint={tr('onboarding.step3.optionalHint')}>
                    <div className="flex gap-2">
                      <Select value={feeCurrency} onValueChange={setFeeCurrency}>
                        <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {CURRENCY_CODES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input type="number" inputMode="decimal" min={0}
                        value={feeAmount} onChange={(e) => setFeeAmount(e.target.value)} placeholder={tr('onboarding.step3.feePlaceholder')} />
                    </div>
                    <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border mt-2">
                      <Label className="text-sm">{tr('onboarding.step3.slidingScaleLabel')}</Label>
                      <Switch checked={slidingScale} onCheckedChange={setSlidingScale} />
                    </div>
                  </Field>
                  <Field label={tr('onboarding.step3.availabilityLabel')}>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABILITY_SLOTS.map((slot) => {
                        const on = availability.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setAvailability((p) => toggleIn(p, slot))}
                            className={cn(
                              'text-xs px-3 py-1.5 rounded-full border',
                              on ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-card-border hover:border-primary/40'
                            )}
                          >{slot}</button>
                        );
                      })}
                    </div>
                  </Field>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">{tr('onboarding.step3.acceptingClientsLabel')}</Label>
                    <Switch checked={acceptingClients} onCheckedChange={setAcceptingClients} />
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <Field label={tr('onboarding.step4.educationLabel')} hint={tr('onboarding.step4.educationHint')}>
                    <Textarea rows={4} value={educationDetails} onChange={(e) => setEducationDetails(e.target.value.slice(0, 800))}
                      placeholder={tr('onboarding.step4.educationPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step4.certificationsLabel')} hint={tr('onboarding.step4.certificationsHint')}>
                    <Textarea rows={3} value={additionalCertifications} onChange={(e) => setAdditionalCertifications(e.target.value.slice(0, 500))}
                      placeholder={tr('onboarding.step4.certificationsPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step4.membershipsLabel')}>
                    <Textarea rows={2} value={professionalMemberships} onChange={(e) => setProfessionalMemberships(e.target.value.slice(0, 300))}
                      placeholder={tr('onboarding.step4.membershipsPlaceholder')} />
                  </Field>
                </>
              )}

              {step === 5 && (
                <>
                  <Field label={tr('onboarding.step5.introVideoLabel')} hint={tr('onboarding.step5.introVideoHint')}>
                    <Input value={introVideoUrl} onChange={(e) => setIntroVideoUrl(e.target.value)} placeholder={tr('onboarding.step5.introVideoPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step5.bannerLabel')} hint={tr('onboarding.step5.bannerHint')}>
                    <Input value={profileBannerUrl} onChange={(e) => setProfileBannerUrl(e.target.value)} placeholder={tr('onboarding.step5.bannerPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step5.websiteLabel')}>
                    <Input value={practiceWebsite} onChange={(e) => setPracticeWebsite(e.target.value)} placeholder={tr('onboarding.step5.websitePlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step5.socialLinksLabel')}>
                    <div className="space-y-2">
                      <Input value={socialLinks.linkedin} onChange={(e) => setSocialLinks((s) => ({ ...s, linkedin: e.target.value }))} placeholder={tr('onboarding.step5.linkedinPlaceholder')} />
                      <Input value={socialLinks.instagram} onChange={(e) => setSocialLinks((s) => ({ ...s, instagram: e.target.value }))} placeholder={tr('onboarding.step5.instagramPlaceholder')} />
                      <Input value={socialLinks.twitter} onChange={(e) => setSocialLinks((s) => ({ ...s, twitter: e.target.value }))} placeholder={tr('onboarding.step5.twitterPlaceholder')} />
                    </div>
                  </Field>
                </>
              )}

              {step === 6 && (
                <>
                  <Field label={tr('onboarding.step6.officeAddressLabel')} hint={tr('onboarding.step6.officeAddressHint')}>
                    <Input value={officeAddress} onChange={(e) => setOfficeAddress(e.target.value)} placeholder={tr('onboarding.step6.officeAddressPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step6.insuranceLabel')} hint={tr('onboarding.step6.insuranceHint')}>
                    <Input value={insuranceAccepted} onChange={(e) => setInsuranceAccepted(e.target.value)} placeholder={tr('onboarding.step6.insurancePlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step6.sessionLengthLabel')}>
                    <Input type="number" inputMode="numeric" min={20} max={180}
                      value={sessionLengthMinutes} onChange={(e) => setSessionLengthMinutes(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder={tr('onboarding.step6.sessionLengthPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step6.cancellationPolicyLabel')}>
                    <Textarea rows={3} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value.slice(0, 400))}
                      placeholder={tr('onboarding.step6.cancellationPolicyPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step6.accessibilityLabel')}>
                    <Textarea rows={2} value={accessibilityInfo} onChange={(e) => setAccessibilityInfo(e.target.value.slice(0, 300))}
                      placeholder={tr('onboarding.step6.accessibilityPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step6.responseTimeLabel')}>
                    <Input value={avgResponseTime} onChange={(e) => setAvgResponseTime(e.target.value)} placeholder={tr('onboarding.step6.responseTimePlaceholder')} maxLength={80} />
                  </Field>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">{tr('onboarding.step6.eveningWeekendLabel')}</Label>
                    <Switch checked={eveningWeekendAvailability} onCheckedChange={setEveningWeekendAvailability} />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <Label className="text-sm">{tr('onboarding.step6.freeConsultationLabel')}</Label>
                    <Switch checked={freeConsultation} onCheckedChange={setFreeConsultation} />
                  </div>
                </>
              )}

              {step === 7 && (
                <>
                  <Field
                    label={tr('onboarding.step7.betweenSessionLabel')}
                    hint={tr('onboarding.step7.betweenSessionHint')}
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
                  <Field label={tr('onboarding.step7.reviewCadenceLabel')}>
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
                  <Field label={tr('onboarding.step7.welcomeMessageLabel')} hint={tr('onboarding.step7.welcomeMessageHint')}>
                    <Textarea rows={3} value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value.slice(0, 400))}
                      placeholder={tr('onboarding.step7.welcomeMessagePlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step7.firstSessionLabel')}>
                    <Textarea rows={4} value={firstSessionExpectations} onChange={(e) => setFirstSessionExpectations(e.target.value.slice(0, 600))}
                      placeholder={tr('onboarding.step7.firstSessionPlaceholder')} />
                  </Field>
                  <Field label={tr('onboarding.step7.philosophyLabel')}>
                    <Textarea rows={4} value={treatmentPhilosophy} onChange={(e) => setTreatmentPhilosophy(e.target.value.slice(0, 600))}
                      placeholder={tr('onboarding.step7.philosophyPlaceholder')} />
                  </Field>
                </>
              )}

              {step === 8 && (
                <>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <div>
                      <Label className="text-sm">{tr('onboarding.step8.lgbtqLabel')}</Label>
                      <p className="text-[11px] text-muted-foreground">{tr('onboarding.step8.lgbtqHint')}</p>
                    </div>
                    <Switch checked={lgbtqAffirming} onCheckedChange={setLgbtqAffirming} />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-card-border">
                    <div>
                      <Label className="text-sm">{tr('onboarding.step8.faithLabel')}</Label>
                      <p className="text-[11px] text-muted-foreground">{tr('onboarding.step8.faithHint')}</p>
                    </div>
                    <Switch checked={faithBased} onCheckedChange={setFaithBased} />
                  </div>
                  <Field label={tr('onboarding.step8.culturalExpertiseLabel')} hint={tr('onboarding.step8.culturalExpertiseHint')}>
                    <Textarea rows={3} value={culturalExpertise} onChange={(e) => setCulturalExpertise(e.target.value.slice(0, 400))}
                      placeholder={tr('onboarding.step8.culturalExpertisePlaceholder')} />
                  </Field>
                </>
              )}

              {step === 9 && (
                <div className="space-y-6">
                  {requiredItems.length > 0 && <section aria-label="Required items still missing" className="rounded-2xl bg-muted/40 p-4">
                    <h2 className="font-medium text-foreground">Still needed</h2>
                    <ul className="mt-3 space-y-2">
                      {requiredItems.map(item => <li key={`${item.step}-${item.label}`}><button type="button" className="text-sm text-primary text-left underline underline-offset-4" onClick={() => setStep(item.step)}>{item.label}</button></li>)}
                    </ul>
                  </section>}
                  <section aria-label="About you" className="rounded-2xl bg-muted/30 p-4 sm:p-6 space-y-6">
                    <h2 className="font-medium text-foreground">About you</h2>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[0]?.label}</h3><button type="button" aria-label="Edit about you, step 1" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(1)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Title" value={title} />
                        <ReviewValue label="Name" value={name} />
                        <ReviewValue label="How you practise" value={modality === 'Other' ? modalityOther : modality} />
                        <ReviewValue label="Current number of clients" value={clientCount} />
                        <ReviewValue label="Between-session challenges" value={challenges.map(c => c === CHALLENGE_OTHER ? challengeOther : c)} />
                        <ReviewValue label="How you heard about Theralink" value={referral} />
                      </dl>
                    </div>
                  </section>
                  <section aria-label="Credentials" className="rounded-2xl bg-muted/30 p-4 sm:p-6 space-y-6">
                    <h2 className="font-medium text-foreground">Credentials</h2>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[1]?.label}</h3><button type="button" aria-label="Edit credentials, step 2" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(2)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Registering body" value={accreditationBody} />
                        <ReviewValue label="Registration number" value={accreditationNumber} />
                        <ReviewValue label="Show registration on profile" value={showAccreditation} />
                        <ReviewValue label="Years of experience" value={yearsExperience} />
                        <ReviewValue label="Qualifications" value={qualifications} />
                        <ReviewValue label="Government ID" value={govIdPath ? 'Added' : ''} />
                        <ReviewValue label="Therapist agreement accepted" value={agreementAccepted} />
                      </dl>
                    </div>
                  </section>
                  <section aria-label="Your practice" className="rounded-2xl bg-muted/30 p-4 sm:p-6 space-y-6">
                    <h2 className="font-medium text-foreground">Your practice</h2>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[2]?.label}</h3><button type="button" aria-label="Edit your practice, step 3" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(3)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Profile photo" value={photoUrl ? 'Added' : ''} />
                        <ReviewValue label="Display name" value={displayName} />
                        <ReviewValue label="Pronouns" value={pronouns} />
                        <ReviewValue label="Title or approach" value={publicModality} />
                        <ReviewValue label="Bio" value={publicBio} />
                        <ReviewValue label="What therapy with you feels like" value={howIWork} />
                        <ReviewValue label="Location" value={publicRegion} />
                        <ReviewValue label="Session format" value={SESSION_FORMATS.find(f => f.v === sessionFormat)?.l} />
                        <ReviewValue label="Languages" value={languages} />
                        <ReviewValue label="Areas you help with" value={focusAreas} />
                        <ReviewValue label="Session fee" value={feeAmount ? `${feeAmount} ${feeCurrency}` : ''} />
                        <ReviewValue label="Fee currency" value={feeCurrency} />
                        <ReviewValue label="Sliding scale" value={slidingScale} />
                        <ReviewValue label="Availability" value={availability} />
                        <ReviewValue label="Accepting clients" value={acceptingClients} />
                      </dl>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[3]?.label}</h3><button type="button" aria-label="Edit your practice, step 4" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(4)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Education" value={educationDetails} />
                        <ReviewValue label="Clinical training and certifications" value={additionalCertifications} />
                        <ReviewValue label="Professional memberships" value={professionalMemberships} />
                      </dl>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[4]?.label}</h3><button type="button" aria-label="Edit your practice, step 5" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(5)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Introduction video URL" value={introVideoUrl} />
                        <ReviewValue label="Banner URL" value={profileBannerUrl} />
                        <ReviewValue label="Practice website" value={practiceWebsite} />
                        <ReviewValue label="LinkedIn" value={socialLinks.linkedin} />
                        <ReviewValue label="Instagram" value={socialLinks.instagram} />
                        <ReviewValue label="Twitter" value={socialLinks.twitter} />
                      </dl>
                    </div>
                  </section>
                  <section aria-label="How you work" className="rounded-2xl bg-muted/30 p-4 sm:p-6 space-y-6">
                    <h2 className="font-medium text-foreground">How you work</h2>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[5]?.label}</h3><button type="button" aria-label="Edit how you work, step 6" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(6)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Office address" value={officeAddress} />
                        <ReviewValue label="Insurance accepted" value={insuranceAccepted} />
                        <ReviewValue label="Session length (minutes)" value={sessionLengthMinutes} />
                        <ReviewValue label="Cancellation policy" value={cancellationPolicy} />
                        <ReviewValue label="Accessibility" value={accessibilityInfo} />
                        <ReviewValue label="Response time" value={avgResponseTime} />
                        <ReviewValue label="Evening or weekend availability" value={eveningWeekendAvailability} />
                        <ReviewValue label="Free consultation" value={freeConsultation} />
                      </dl>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[6]?.label}</h3><button type="button" aria-label="Edit how you work, step 7" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(7)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="Between-session approach" value={BETWEEN_SESSION_OPTIONS.find(o => o.value === betweenSessionModel)?.label} />
                        <ReviewValue label="Review cadence" value={REVIEW_CADENCE_OPTIONS.find(o => o.value === reviewCadence)?.label} />
                        <ReviewValue label="Welcome message" value={welcomeMessage} />
                        <ReviewValue label="First-session expectations" value={firstSessionExpectations} />
                        <ReviewValue label="Treatment philosophy" value={treatmentPhilosophy} />
                      </dl>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4"><h3 className="text-sm font-medium">{MILESTONES[7]?.label}</h3><button type="button" aria-label="Edit how you work, step 8" className="text-sm text-primary underline underline-offset-4" onClick={() => setStep(8)}>Edit</button></div>
                      <dl className="space-y-4">
                        <ReviewValue label="LGBTQ+ affirming" value={lgbtqAffirming} />
                        <ReviewValue label="Faith-informed practice" value={faithBased} />
                        <ReviewValue label="Cultural expertise" value={culturalExpertise} />
                      </dl>
                    </div>
                  </section>
                  <p className="text-sm text-muted-foreground">{tr('onboarding.step9.reviewNotice')}</p>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {missingNow.length > 0 && (
            <div className="mt-6 rounded-lg border border-card-border bg-muted/40 p-3" role="status">
              <p className="text-xs font-medium text-foreground mb-1">Still needed before you can continue:</p>
              <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
                {missingNow.map((m) => <li key={m}>{m}</li>)}
              </ul>
            </div>
          )}
          <div className="flex items-center gap-3 mt-7 flex-wrap">
            {step > 1 && (
              <Button variant="outline" onClick={() => setStep((s) => Math.max(1, s - 1))} className="flex-1 min-w-[100px]">
                <ArrowLeft className="h-4 w-4" /> {tr('onboarding.nav.back')}
              </Button>
            )}
            {step < TOTAL_STEPS ? (
              <Button variant="hero" onClick={handleContinue} disabled={!canNext} className="flex-1 min-w-[140px]">
                {tr('onboarding.nav.continue')} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : guest ? (
              <Button variant="hero" onClick={createAccount} disabled={requiredItems.length > 0} className="flex-1 min-w-[160px]">
                Create account to submit
              </Button>
            ) : (
              <Button variant="hero" onClick={handleSubmit} disabled={submitting || requiredItems.length > 0} className="flex-1 min-w-[160px]">
                {submitting ? (<><BrandLoader className="h-4 w-4 mr-2 animate-spin" /> {tr('onboarding.nav.submitting')}</>) : (<>{tr('onboarding.nav.submitForReview')} <ArrowRight className="h-4 w-4" /></>)}
              </Button>
            )}
          </div>
        </div>
        </div>
      </div>
      </div>
    </div>
  );
}

// ────────────────────────────── helpers ──────────────────────────────
function WhyPanel({ children }: { children: ReactNode }) {
  const { t: tr } = useTranslation('therapist');
  return (
    <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/40 border border-card-border mb-5">
      <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
      <div className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{tr('onboarding.whyWeAsk')} </span>{children}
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
      aria-pressed={active}
      className={cn(
        'flex min-h-12 items-center justify-between gap-2 rounded-2xl border px-4 py-2 text-left text-sm font-medium transition-all duration-200',
        active ? 'border-primary bg-primary/10 text-foreground shadow-sm' : 'border-card-border bg-card text-foreground hover:border-primary/40 hover:bg-primary/5'
      )}
    >
      <span className="min-w-0">{children}</span>
      {active && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />}
    </button>
  );
}

export function ReviewValue({ label, value }: { label: string; value: string | string[] | boolean | null | undefined }) {
  const empty = value == null || value === '' || (typeof value === 'string' && !value.trim()) || (Array.isArray(value) && value.length === 0);
  return <div className="min-w-0 space-y-1">
    <dt className="text-xs text-muted-foreground">{label}</dt>
    <dd className="text-sm text-foreground whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
      {empty ? <span className="text-muted-foreground">Not added</span> : Array.isArray(value) ?
        <ul className="flex flex-wrap gap-2">{value.map((item, index) => <li key={`${index}-${item}`} className="rounded-full bg-primary/10 px-3 py-1 text-primary">{item}</li>)}</ul> :
        typeof value === 'boolean' ? (value ? 'Yes' : 'No') : value}
    </dd>
  </div>;
}
