import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserPlus, ShieldCheck, User, FileSignature, Send, Check, ArrowLeft, ArrowRight, Loader2, Upload, Paperclip, X, Eye, EyeOff, GraduationCap, FileText, Plus, IdCard, Image as ImageIcon, Globe } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { currencyOptions } from '@/lib/currencyUtils';
import { LICENSE_OPTIONS } from '@/config/therapistLicenseTypes';
import { THERAPIST_AGREEMENT_VERSION } from '@/lib/legalVersion';

// ─── Constants ────────────────────────────────────────────────────────────────

function getSpecialties(tr: TFunction): string[] {
  return tr('signup.arrays.specialties', { returnObjects: true }) as string[];
}

const MODALITIES = ['CBT', 'DBT', 'ACT', 'EMDR', 'Psychodynamic', 'Person-centred', 'Integrative', 'Trauma-informed'];
function getLanguageOptions(tr: TFunction): string[] {
  return tr('signup.arrays.languages', { returnObjects: true }) as string[];
}
function getClientCountryOptions(tr: TFunction): string[] {
  return tr('signup.arrays.clientCountries', { returnObjects: true }) as string[];
}
function getSessionFormatOptions(tr: TFunction): { value: string; label: string }[] {
  return tr('signup.arrays.sessionFormats', { returnObjects: true }) as { value: string; label: string }[];
}
function getTherapyTypeOptions(tr: TFunction): { value: string; label: string }[] {
  return tr('signup.arrays.therapyTypes', { returnObjects: true }) as { value: string; label: string }[];
}
function getSafetyItems(tr: TFunction): string[] {
  return tr('signup.arrays.safetyItems', { returnObjects: true }) as string[];
}
function getAgreementItems(tr: TFunction): string[] {
  return tr('signup.arrays.agreementItems', { returnObjects: true }) as string[];
}

// ─── Schemas ──────────────────────────────────────────────────────────────────

function buildAccountSchema(tr: TFunction) {
  return z.object({
    email: z.string().email(tr('signup.schema.invalidEmail')),
    password: z.string().min(8, tr('signup.schema.passwordMin')),
    confirmPassword: z.string(),
  }).refine(d => d.password === d.confirmPassword, {
    message: tr('signup.schema.passwordsDontMatch'),
    path: ['confirmPassword'],
  });
}

function buildAboutSchema(tr: TFunction) {
  return z.object({
  fullName: z.string().min(2, tr('signup.schema.fullNameRequired')).max(100),
  phone: z.string().optional(),
  professionalTitle: z.string().min(2, tr('signup.schema.professionalTitleRequired')).max(100),
  website: z.string().url(tr('signup.schema.invalidUrl')).optional().or(z.literal('')),
  licenseType: z.string().min(1, tr('signup.schema.licenseTypeRequired')),
  licenseNumber: z.string().min(1, tr('signup.schema.licenseNumberRequired')),
  licensingBody: z.string().min(2, tr('signup.schema.licensingBodyRequired')),
  licenseState: z.string().min(1, tr('signup.schema.licenseStateRequired')),
  licenseExpiry: z.string().optional(),
  yearsExperience: z.coerce.number().min(0).max(60),
  yearsLicensed: z.coerce.number().min(0).max(60),
  degree: z.string().min(2, tr('signup.schema.degreeRequired')),
  institution: z.string().min(2, tr('signup.schema.institutionRequired')),
  graduationYear: z.coerce.number({ invalid_type_error: tr('signup.schema.graduationYearRequired') }).min(1950, tr('signup.schema.enterValidYear')).max(new Date().getFullYear(), tr('signup.schema.enterValidYear')),
  specialties: z.array(z.string()).min(1, tr('signup.schema.selectSpecialty')),
  modalities: z.array(z.string()).min(1, tr('signup.schema.selectModality')),
  therapyTypes: z.array(z.string()).min(1, tr('signup.schema.selectTherapyType')),
  minClientAge: z.coerce.number().min(0).max(120),
  maxClientAge: z.coerce.number().min(0).max(120),
  languages: z.array(z.string()).min(1, tr('signup.schema.selectLanguage')),
  sessionFormats: z.array(z.string()).min(1, tr('signup.schema.selectSessionFormat')),
  acceptedClientCountries: z.array(z.string()).min(1, tr('signup.schema.addClientCountry')),
  clientLocationNote: z.string().max(300).optional(),
  country: z.string().min(2, tr('signup.schema.countryRequired')),
  timezone: z.string().min(2, tr('signup.schema.timezoneRequired')),
  bio: z.string().min(150, tr('signup.schema.bioMin')).max(1200, tr('signup.schema.bioMax')),
  whoIWorkWith: z.string().min(20, tr('signup.schema.whoIWorkWithRequired')).max(500),
  availabilitySummary: z.string().min(10, tr('signup.schema.availabilitySummaryRequired')).max(300),
  hourlyRate: z.coerce.number().min(1, tr('signup.schema.hourlyRateRequired')),
  // Optional
  pronouns: z.string().optional(),
  introVideoUrl: z.string().url().optional().or(z.literal('')),
  additionalCertifications: z.string().optional(),
  memberships: z.string().optional(),
  awards: z.string().optional(),
  publications: z.string().optional(),
  slidingScale: z.boolean().optional(),
  slidingScaleNote: z.string().optional(),
  insuranceAccepted: z.string().optional(),
  officeAddress: z.string().optional(),
  cancellationPolicy: z.string().optional(),
  sessionLengthMinutes: z.coerce.number().optional().or(z.literal('')),
  eveningAvailability: z.boolean().optional(),
  weekendAvailability: z.boolean().optional(),
  accessibilityNotes: z.string().optional(),
  welcomeMessage: z.string().min(10, tr('signup.schema.welcomeMessageRequired')),
  firstSessionExpectations: z.string().min(10, tr('signup.schema.firstSessionExpectationsRequired')),
  treatmentPhilosophy: z.string().min(10, tr('signup.schema.treatmentPhilosophyRequired')),
  calendarPreferences: z.string().optional(),
  responseTimeHours: z.coerce.number().optional().or(z.literal('')),
  freeConsultation: z.boolean().optional(),
  lgbtqAffirming: z.boolean().optional(),
  faithBased: z.boolean().optional(),
  culturalExpertise: z.string().optional(),
  });
}

type AccountFormData = z.infer<ReturnType<typeof buildAccountSchema>>;
type AboutFormData = z.infer<ReturnType<typeof buildAboutSchema>>;

// ─── Wizard steps ─────────────────────────────────────────────────────────────

const WIZARD_STEP_ICONS = [UserPlus, ShieldCheck, User, FileSignature, Send];
function getWizardSteps(tr: TFunction) {
  const labels = [
    tr('signup.wizardSteps.account'),
    tr('signup.wizardSteps.safety'),
    tr('signup.wizardSteps.aboutYou'),
    tr('signup.wizardSteps.agreement'),
    tr('signup.wizardSteps.submit'),
  ];
  return labels.map((label, i) => ({ id: i + 1, label, icon: WIZARD_STEP_ICONS[i] }));
}

// ─── Helper: step indicator ────────────────────────────────────────────────────

function StepBar({ current }: { current: number }) {
  const { t: tr } = useTranslation('therapist');
  const WIZARD_STEPS = getWizardSteps(tr);
  return (
    <div className="flex items-center justify-center gap-1 mb-8">
      {WIZARD_STEPS.map((s, i) => (
        <div key={s.id} className="flex items-center">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            current === s.id
              ? 'bg-primary text-primary-foreground'
              : current > s.id
              ? 'bg-primary/20 text-primary'
              : 'bg-muted text-muted-foreground'
          }`}>
            {current > s.id
              ? <Check className="h-3 w-3" />
              : <s.icon className="h-3 w-3" />}
            <span className="hidden sm:inline">{s.label}</span>
          </div>
          {i < WIZARD_STEPS.length - 1 && (
            <div className={`w-4 sm:w-6 h-0.5 ${current > s.id ? 'bg-primary' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function TherapistSignup() {
  const { t: tr } = useTranslation('therapist');
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, profile, loading: authLoading } = useAuth();

  const SPECIALTIES = getSpecialties(tr);
  const LANGUAGES = getLanguageOptions(tr);
  const CLIENT_COUNTRY_OPTIONS = getClientCountryOptions(tr);
  const SESSION_FORMATS = getSessionFormatOptions(tr);
  const THERAPY_TYPES = getTherapyTypeOptions(tr);
  const SAFETY_ITEMS = getSafetyItems(tr);
  const AGREEMENT_ITEMS = getAgreementItems(tr);

  // Wizard state
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const [safetyChecked, setSafetyChecked] = useState<boolean[]>(Array(SAFETY_ITEMS.length).fill(false));
  const [agreementChecked, setAgreementChecked] = useState<boolean[]>(Array(AGREEMENT_ITEMS.length).fill(false));
  const [selectedCurrency, setSelectedCurrency] = useState('GBP');
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; path: string; size: number }[]>([]);
  const [headshotUrl, setHeadshotUrl] = useState<string | null>(null);
  const [govIdPath, setGovIdPath] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingHeadshot, setIsUploadingHeadshot] = useState(false);
  const [isUploadingGovId, setIsUploadingGovId] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [aboutSubStep, setAboutSubStep] = useState(1); // 1=Personal, 2=Verification, 3=License, 4=Education, 5=Profile, 6=Optional, 7=Docs
  const [customSpecialtyInput, setCustomSpecialtyInput] = useState('');

  // Route based on the applicant's real status (prevents UNIQUE(user_id)
  // insert failure on re-submit, too). The application row is the source
  // of truth, NOT profile.therapist_bio alone — that field is written at
  // initial submission regardless of outcome, so a bio-only check can't
  // tell an approved therapist from a rejected one, and used to redirect
  // rejected applicants straight back out before they could ever resubmit.
  useEffect(() => {
    if (authLoading || !user) return;
    (async () => {
      const { data } = await supabase
        .from('therapist_applications')
        .select('status')
        .eq('user_id', user.id)
        .maybeSingle();
      if (data) {
        if (data.status === 'approved') navigate('/therapist', { replace: true });
        else if (data.status === 'pending') navigate('/therapist-pending', { replace: true });
        // rejected: allow the user to edit & resubmit here (handled in submit via upsert)
        return;
      }
      // No application row at all — e.g. credentialed through the older
      // TherapistOnboarding flow, which doesn't create one. Fall back to
      // the bio check so an already-credentialed therapist isn't shown the
      // signup wizard again.
      if ((profile as any)?.therapist_bio) navigate('/therapist', { replace: true });
    })();
  }, [user, profile, authLoading, navigate]);

  // If user is already logged in, skip step 1
  useEffect(() => {
    if (!authLoading && user) {
      setUserId(user.id);
      setUserEmail(user.email || '');
      setStep(2);
    }
  }, [user, authLoading]);

  // ── Forms ──────────────────────────────────────────────────────────────────

  const accountForm = useForm<AccountFormData>({ resolver: zodResolver(buildAccountSchema(tr)) });
  const aboutForm = useForm<AboutFormData>({
    resolver: zodResolver(buildAboutSchema(tr)),
    defaultValues: {
      specialties: [], modalities: [], therapyTypes: [],
      languages: ['English'], sessionFormats: [], acceptedClientCountries: [],
      yearsExperience: 0, yearsLicensed: 0,
      minClientAge: 18, maxClientAge: 99,
      slidingScale: false, eveningAvailability: false, weekendAvailability: false,
      freeConsultation: false, lgbtqAffirming: false, faithBased: false,
    },
  });

  const selectedSpecialties = aboutForm.watch('specialties') || [];
  const selectedModalities = aboutForm.watch('modalities') || [];
  const selectedLanguages = aboutForm.watch('languages') || [];
  const selectedSessionFormats = aboutForm.watch('sessionFormats') || [];
  const selectedAcceptedCountries = aboutForm.watch('acceptedClientCountries') || [];
  const selectedTherapyTypes = aboutForm.watch('therapyTypes') || [];

  // Pre-fill from intake answers stored on profile
  useEffect(() => {
    if (!profile) return;
    const p = profile as any;
    const fullName = p.nickname ? `${p.professional_title ? p.professional_title + ' ' : ''}${p.nickname}`.trim() : '';
    if (fullName && !aboutForm.getValues('fullName')) aboutForm.setValue('fullName', fullName);
    if (p.professional_title && !aboutForm.getValues('professionalTitle')) {
      aboutForm.setValue('professionalTitle', p.professional_title);
    }
    if (p.practice_modality && (aboutForm.getValues('specialties') || []).length === 0) {
      aboutForm.setValue('specialties', [p.practice_modality]);
    }
    if (p.therapist_currency) setSelectedCurrency(p.therapist_currency);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const toggleSpecialty = (s: string) => {
    const cur = selectedSpecialties;
    aboutForm.setValue('specialties', cur.includes(s) ? cur.filter(x => x !== s) : [...cur, s]);
  };

  const toggleArrayValue = (field: 'modalities' | 'languages' | 'sessionFormats' | 'therapyTypes' | 'acceptedClientCountries', value: string) => {
    const current = (aboutForm.getValues(field) || []) as string[];
    aboutForm.setValue(field, current.includes(value) ? current.filter(x => x !== value) : [...current, value]);
  };

  const addCustomSpecialty = () => {
    const trimmed = customSpecialtyInput.trim();
    if (!trimmed || selectedSpecialties.includes(trimmed)) return;
    aboutForm.setValue('specialties', [...selectedSpecialties, trimmed]);
    setCustomSpecialtyInput('');
  };

  // ── Step 1: Create Account ─────────────────────────────────────────────────

  const handleCreateAccount = accountForm.handleSubmit(async (data) => {
    try {
      const { data: signUpData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { emailRedirectTo: window.location.origin },
      });
      if (error) throw error;
      const uid = signUpData.user?.id;
      if (!uid) throw new Error(tr('signup.step1.signUpNoUserId'));

      // Mark profile so the client onboarding flow is bypassed for this applicant.
      // The handle_new_user trigger creates the row; we update it to skip /onboarding.
      try {
        await supabase
          .from('profiles')
          .update({ onboarding_completed: true })
          .eq('id', uid);
      } catch (_) { /* non-blocking. pending screen still works via app-status check */ }

      setUserId(uid);
      setUserEmail(data.email);
      setStep(2);
    } catch (err: any) {
      toast({ title: tr('signup.step1.signUpFailedTitle'), description: err.message, variant: 'destructive' });
    }
  });

  // ── Step 2: Safety ─────────────────────────────────────────────────────────

  const allSafetyChecked = safetyChecked.every(Boolean);

  // ── Step 3: About You (sub-steps) ──────────────────────────────────────────

  const ABOUT_SUBSTEP_FIELDS: Record<number, (keyof AboutFormData)[]> = {
    1: ['fullName', 'professionalTitle'],
    2: [], // Verification uploads validated separately (headshot required)
    3: ['licenseType', 'licenseNumber', 'licensingBody', 'licenseState', 'yearsExperience', 'yearsLicensed'],
    4: ['specialties', 'modalities', 'therapyTypes', 'minClientAge', 'maxClientAge'],
    5: ['bio', 'country', 'timezone', 'languages', 'sessionFormats', 'acceptedClientCountries', 'whoIWorkWith', 'availabilitySummary', 'hourlyRate'],
    6: ['welcomeMessage', 'firstSessionExpectations', 'treatmentPhilosophy'],
    7: [],
  };

  const TOTAL_SUBSTEPS = 7;

  const handleAboutNext = async () => {
    if (aboutSubStep === 2 && !headshotUrl) {
      toast({ title: tr('signup.step3.headshotRequiredTitle'), description: tr('signup.step3.headshotRequiredDesc'), variant: 'destructive' });
      return;
    }
    if (aboutSubStep === 2 && !govIdPath) {
      toast({ title: tr('signup.step3.govIdRequiredTitle'), description: tr('signup.step3.govIdRequiredDesc'), variant: 'destructive' });
      return;
    }
    const fields = ABOUT_SUBSTEP_FIELDS[aboutSubStep];
    const valid = fields.length ? await aboutForm.trigger(fields) : true;
    if (!valid) return;
    if (aboutSubStep < TOTAL_SUBSTEPS) { setAboutSubStep(s => s + 1); return; }
    setStep(4);
  };

  const handleAboutBack = () => {
    if (aboutSubStep > 1) { setAboutSubStep(s => s - 1); return; }
    setStep(2);
  };

  // Headshot upload (public bucket)
  const uploadHeadshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!userId) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: tr('signup.step3.tooLargeTitle'), description: tr('signup.step3.max5mb'), variant: 'destructive' });
      return;
    }
    setIsUploadingHeadshot(true);
    try {
      const path = `${userId}/headshot_${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
      setHeadshotUrl(data.publicUrl);
    } catch (err: any) {
      toast({ title: tr('signup.step3.uploadFailedTitle'), description: err.message, variant: 'destructive' });
    } finally {
      setIsUploadingHeadshot(false);
      e.target.value = '';
    }
  };

  // Government ID upload (private credentials bucket)
  const uploadGovId = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!userId) return;
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: tr('signup.step3.tooLargeTitle'), description: tr('signup.step3.max10mb'), variant: 'destructive' });
      return;
    }
    setIsUploadingGovId(true);
    try {
      const path = `${userId}/gov_id_${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('therapist-credentials').upload(path, file, { upsert: true });
      if (error) throw error;
      setGovIdPath(path);
    } catch (err: any) {
      toast({ title: tr('signup.step3.uploadFailedTitle'), description: err.message, variant: 'destructive' });
    } finally {
      setIsUploadingGovId(false);
      e.target.value = '';
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!userId) return;
    const files = e.target.files;
    if (!files?.length) return;
    const MAX = 5 * 1024 * 1024;
    const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];
    for (const file of Array.from(files)) {
      if (file.size > MAX) { toast({ title: tr('signup.step3.fileTooLargeTitle'), description: tr('signup.step3.fileTooLargeDesc', { name: file.name }), variant: 'destructive' }); continue; }
      if (!ALLOWED.includes(file.type)) { toast({ title: tr('signup.step3.invalidTypeTitle'), description: tr('signup.step3.invalidTypeDesc', { name: file.name }), variant: 'destructive' }); continue; }
      setIsUploading(true);
      try {
        const path = `${userId}/${Date.now()}_${file.name}`;
        const { error } = await supabase.storage.from('therapist-documents').upload(path, file);
        if (error) throw error;
        setUploadedFiles(p => [...p, { name: file.name, path, size: file.size }]);
      } catch (err: any) {
        toast({ title: tr('signup.step3.uploadFailedTitle'), description: err.message, variant: 'destructive' });
      } finally {
        setIsUploading(false);
      }
    }
    e.target.value = '';
  };

  const removeFile = async (path: string) => {
    await supabase.storage.from('therapist-documents').remove([path]);
    setUploadedFiles(p => p.filter(f => f.path !== path));
  };

  // ── Step 4: Agreement ──────────────────────────────────────────────────────

  const allAgreementChecked = agreementChecked.every(Boolean);

  // ── Step 5: Submit ─────────────────────────────────────────────────────────

  // Coerce any value into a clean string[] for Postgres text[] columns.
  // Guards against a stray string (with parens, commas, etc.) landing in an array field.
  const ensureArray = (v: unknown): string[] => {
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
    if (typeof v === 'string') return v.split(/[\n;,]+/).map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const handleSubmit = async () => {
    if (!userId) return;
    setIsSubmitting(true);
    try {
      const data = aboutForm.getValues();
      const { data: inserted, error } = await supabase.from('therapist_applications').upsert({
        user_id: userId,
        full_name: data.fullName,
        professional_title: data.professionalTitle,
        phone: data.phone || null,
        website: data.website || null,
        license_type: data.licenseType,
        license_number: data.licenseNumber,
        licensing_body: data.licensingBody,
        license_state: data.licenseState,
        license_expiry: data.licenseExpiry || null,
        years_experience: Number(data.yearsExperience) || 0,
        years_licensed: Number(data.yearsLicensed) || 0,
        degree: data.degree || null,
        institution: data.institution || null,
        graduation_year: data.graduationYear ? Number(data.graduationYear) : null,
        specialties: ensureArray(data.specialties),
        modalities: ensureArray(data.modalities),
        therapy_types: ensureArray(data.therapyTypes),
        min_client_age: Number(data.minClientAge),
        max_client_age: Number(data.maxClientAge),
        languages: ensureArray(data.languages),
        session_formats: ensureArray(data.sessionFormats),
        country: data.country,
        timezone: data.timezone,
        who_i_work_with: data.whoIWorkWith,
        availability_summary: data.availabilitySummary,
        bio: data.bio,
        hourly_rate: data.hourlyRate ? Number(data.hourlyRate) : null,
        currency: selectedCurrency,
        headshot_url: headshotUrl,
        government_id_url: govIdPath,
        pronouns: data.pronouns || null,
        intro_video_url: data.introVideoUrl || null,
        additional_certifications: data.additionalCertifications || null,
        memberships: data.memberships || null,
        awards: data.awards || null,
        publications: data.publications || null,
        sliding_scale: !!data.slidingScale,
        sliding_scale_note: data.slidingScaleNote || null,
        insurance_accepted: ensureArray(data.insuranceAccepted),
        office_address: data.officeAddress || null,
        cancellation_policy: data.cancellationPolicy || null,
        session_length_minutes: data.sessionLengthMinutes ? Number(data.sessionLengthMinutes) : null,
        evening_availability: !!data.eveningAvailability,
        weekend_availability: !!data.weekendAvailability,
        accessibility_notes: data.accessibilityNotes || null,
        welcome_message: data.welcomeMessage || null,
        first_session_expectations: data.firstSessionExpectations || null,
        treatment_philosophy: data.treatmentPhilosophy || null,
        calendar_preferences: data.calendarPreferences || null,
        response_time_hours: data.responseTimeHours ? Number(data.responseTimeHours) : null,
        free_consultation: !!data.freeConsultation,
        lgbtq_affirming: !!data.lgbtqAffirming,
        faith_based: !!data.faithBased,
        cultural_expertise: ensureArray(data.culturalExpertise),
        attachment_urls: ensureArray(uploadedFiles.map(f => f.path)),
        status: 'pending',
        submitted_at: new Date().toISOString(),
        rejection_reason: null,
      }, { onConflict: 'user_id' }).select('id').single();
      if (error) throw error;

      try {
        await (supabase as any).from('legal_acceptances').insert({
          user_id: userId,
          kind: 'therapist_agreement',
          version: THERAPIST_AGREEMENT_VERSION,
        });
      } catch {
        // Best-effort compliance record — never block a successful application submit on this.
      }

      await supabase.from('profiles').update({
        nickname: data.fullName,
        professional_title: data.professionalTitle,
        license_number: data.licenseNumber,
        licensing_body: data.licensingBody,
        years_experience: Number(data.yearsExperience) || 0,
        years_licensed: Number(data.yearsLicensed) || 0,
        therapist_specialties: ensureArray(data.specialties),
        therapist_modalities: ensureArray(data.modalities),
        therapy_types: ensureArray(data.therapyTypes),
        min_client_age: Number(data.minClientAge),
        max_client_age: Number(data.maxClientAge),
        therapist_languages: ensureArray(data.languages),
        session_formats: ensureArray(data.sessionFormats),
        accepted_client_countries: ensureArray(data.acceptedClientCountries),
        client_location_note: data.clientLocationNote || null,
        country: data.country,
        timezone: data.timezone,
        therapist_bio: data.bio,
        public_bio: data.bio.slice(0, 280),
        who_i_work_with: data.whoIWorkWith,
        availability_summary: data.availabilitySummary,
        therapist_hourly_rate: data.hourlyRate ? Number(data.hourlyRate) : null,
        therapist_currency: selectedCurrency,
        therapist_avatar_url: headshotUrl,
        government_id_url: govIdPath,
        pronouns: data.pronouns || null,
        intro_video_url: data.introVideoUrl || null,
        additional_certifications: data.additionalCertifications || null,
        memberships: data.memberships || null,
        awards: data.awards || null,
        publications: data.publications || null,
        sliding_scale: !!data.slidingScale,
        sliding_scale_note: data.slidingScaleNote || null,
        insurance_accepted: ensureArray(data.insuranceAccepted),
        office_address: data.officeAddress || null,
        cancellation_policy: data.cancellationPolicy || null,
        session_length_minutes: data.sessionLengthMinutes ? Number(data.sessionLengthMinutes) : null,
        evening_availability: !!data.eveningAvailability,
        weekend_availability: !!data.weekendAvailability,
        accessibility_notes: data.accessibilityNotes || null,
        welcome_message: data.welcomeMessage || null,
        first_session_expectations: data.firstSessionExpectations || null,
        treatment_philosophy: data.treatmentPhilosophy || null,
        calendar_preferences: data.calendarPreferences || null,
        response_time_hours: data.responseTimeHours ? Number(data.responseTimeHours) : null,
        free_consultation: !!data.freeConsultation,
        lgbtq_affirming: !!data.lgbtqAffirming,
        faith_based: !!data.faithBased,
        cultural_expertise: ensureArray(data.culturalExpertise),
      } as any).eq('id', userId);

      // Send therapist welcome email
      try {
        const { error: welcomeEmailError } = await supabase.functions.invoke('send-welcome-email', {
          body: { userId, email: userEmail, role: 'therapist' },
        });
        if (welcomeEmailError) console.warn('Therapist welcome email failed:', welcomeEmailError.message);
      } catch (emailError) {
        console.warn('Therapist welcome email failed:', emailError);
      }

      // Notify admins of new application
      try {
        if (inserted?.id) {
          const { error: notifyError } = await supabase.functions.invoke('notify-admins-therapist-application', {
            body: { applicationId: inserted.id },
          });
          if (notifyError) console.warn('Admin therapist application notification failed:', notifyError.message);
        }
      } catch (notifyError) {
        console.warn('Admin therapist application notification failed:', notifyError);
      }

      setSubmitted(true);
    } catch (err: any) {
      const msg = err?.message || tr('signup.submitErrors.genericFallback');
      console.error('Therapist application submit failed:', err);
      let friendly = msg;
      if (/duplicate key|unique/i.test(msg)) {
        friendly = tr('signup.submitErrors.duplicateKey');
      } else if (/malformed array literal/i.test(msg)) {
        friendly = tr('signup.submitErrors.malformedArray');
      }
      toast({ title: tr('signup.submitErrors.submissionFailedTitle'), description: friendly, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background isolate relative">
      {/* Solid scrim so no previous-route content can bleed during route transition */}
      <div aria-hidden className="fixed inset-0 bg-background -z-10" />
      {/* Header */}
      <header className="border-b border-border bg-background sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-display font-light text-lg tracking-tight text-foreground">
              Thera<span className="text-primary">link</span>
            </span>
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/become-therapist')}>
            <ArrowLeft className="h-4 w-4 mr-1" /> {tr('signup.header.overview')}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 max-w-2xl">
        {/* Success state */}
        {submitted ? (
          <Card className="border-primary/30 bg-primary/5 text-center">
            <CardContent className="pt-10 pb-10 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                <Check className="h-8 w-8 text-primary" />
              </div>
              <h2 className="font-display font-light text-2xl text-foreground">{tr('signup.success.title')}</h2>
              <p className="text-muted-foreground max-w-sm mx-auto">
                {tr('signup.success.body')}
              </p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                {tr('signup.success.body2')}
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <Button variant="outline" onClick={() => navigate('/therapist-pending')}>{tr('signup.success.viewStatus')}</Button>
                <Button
                  onClick={() => {
                    try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {}
                    navigate('/dashboard?as=client');
                  }}
                >
                  {tr('signup.success.exploreWhileWait')}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center mb-6">
              <h1 className="font-display font-light text-2xl md:text-3xl text-foreground">{tr('signup.hero.title')}</h1>
              <p className="text-muted-foreground text-sm mt-1">{tr('signup.hero.subtitle')}</p>
            </div>

            <StepBar current={step} />

            {/* ── STEP 1: Create Account ── */}
            {step === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-primary" /> {tr('signup.step1.createYourAccount')}
                  </CardTitle>
                  <CardDescription>{tr('signup.step1.setUpCredentials')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateAccount} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">{tr('signup.step1.emailLabel')}</Label>
                      <Input id="email" type="email" placeholder={tr('signup.step1.emailPlaceholder')} {...accountForm.register('email')} />
                      {accountForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{accountForm.formState.errors.email.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">{tr('signup.step1.passwordLabel')}</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder={tr('signup.step1.passwordPlaceholder')}
                          {...accountForm.register('password')}
                          className="pr-10"
                        />
                        <button type="button" onClick={() => setShowPassword(p => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {accountForm.formState.errors.password && (
                        <p className="text-sm text-destructive">{accountForm.formState.errors.password.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">{tr('signup.step1.confirmPasswordLabel')}</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirm ? 'text' : 'password'}
                          placeholder={tr('signup.step1.confirmPasswordPlaceholder')}
                          {...accountForm.register('confirmPassword')}
                          className="pr-10"
                        />
                        <button type="button" onClick={() => setShowConfirm(p => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                          {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {accountForm.formState.errors.confirmPassword && (
                        <p className="text-sm text-destructive">{accountForm.formState.errors.confirmPassword.message}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <p className="text-sm text-muted-foreground">
                        {tr('signup.step1.alreadyHaveAccount')}{' '}
                        <Link to="/auth" className="text-primary hover:underline">{tr('signup.step1.signIn')}</Link>
                      </p>
                      <Button type="submit" disabled={accountForm.formState.isSubmitting}>
                        {accountForm.formState.isSubmitting
                          ? <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          : null}
                        {tr('signup.step1.next')} <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* ── STEP 2: Safety ── */}
            {step === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" /> {tr('signup.step2.title')}
                  </CardTitle>
                  <CardDescription>
                    {tr('signup.step2.subtitle')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {SAFETY_ITEMS.map((item, i) => (
                    <div key={i} className={`flex items-start gap-3 p-4 rounded-lg border transition-colors ${
                      safetyChecked[i] ? 'border-primary/40 bg-primary/5' : 'border-border bg-muted/30'
                    }`}>
                      <Checkbox
                        id={`safety-${i}`}
                        checked={safetyChecked[i]}
                        onCheckedChange={(v) => {
                          const next = [...safetyChecked];
                          next[i] = Boolean(v);
                          setSafetyChecked(next);
                        }}
                        className="mt-0.5 shrink-0"
                      />
                      <label htmlFor={`safety-${i}`} className="text-sm text-foreground leading-relaxed cursor-pointer">
                        {item}
                      </label>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                    {user ? (
                      <div />
                    ) : (
                      <Button variant="outline" onClick={() => setStep(1)}>
                        <ArrowLeft className="h-4 w-4 mr-2" /> {tr('signup.step2.back')}
                      </Button>
                    )}
                    <Button onClick={() => setStep(3)} disabled={!allSafetyChecked}>
                      {tr('signup.step2.next')} <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ── STEP 3: About You (sub-steps) ── */}
            {step === 3 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <User className="h-5 w-5 text-primary" /> {tr('signup.step3.title')}
                    </CardTitle>
                    <span className="text-xs text-muted-foreground">{aboutSubStep} / {TOTAL_SUBSTEPS}</span>
                  </div>
                  <CardDescription>
                    {tr(`signup.step3.subStepLabels.${aboutSubStep}`)}
                  </CardDescription>
                  {/* Sub-step pills */}
                  <div className="flex gap-1.5 pt-1">
                    {[
                      { n: 1, icon: User },
                      { n: 2, icon: IdCard },
                      { n: 3, icon: FileText },
                      { n: 4, icon: GraduationCap },
                      { n: 5, icon: TheralinkMark },
                      { n: 6, icon: Plus },
                      { n: 7, icon: Paperclip },
                    ].map(({ n }) => (
                      <div key={n} className={`h-1.5 flex-1 rounded-full transition-all ${
                        aboutSubStep >= n ? 'bg-primary' : 'bg-muted'
                      }`} />
                    ))}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">

                  {/* Sub-step 1: Personal Info */}
                  {aboutSubStep === 1 && (
                    <>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub1.fullNameLabel')}</Label>
                        <Input placeholder={tr('signup.step3.sub1.fullNamePlaceholder')} {...aboutForm.register('fullName')} />
                        {aboutForm.formState.errors.fullName && <p className="text-sm text-destructive">{aboutForm.formState.errors.fullName.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub1.emailLabel')}</Label>
                        <Input value={userEmail} disabled className="bg-muted" />
                        <p className="text-xs text-muted-foreground">{tr('signup.step3.sub1.emailHint')}</p>
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub1.phoneLabel')}</Label>
                        <Input placeholder={tr('signup.step3.sub1.phonePlaceholder')} {...aboutForm.register('phone')} />
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub1.titleLabel')}</Label>
                        <Input placeholder={tr('signup.step3.sub1.titlePlaceholder')} {...aboutForm.register('professionalTitle')} />
                        {aboutForm.formState.errors.professionalTitle && <p className="text-sm text-destructive">{aboutForm.formState.errors.professionalTitle.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub1.websiteLabel')}</Label>
                        <Input placeholder={tr('signup.step3.sub1.websitePlaceholder')} {...aboutForm.register('website')} />
                        {aboutForm.formState.errors.website && <p className="text-sm text-destructive">{aboutForm.formState.errors.website.message}</p>}
                      </div>
                    </>
                  )}

                  {/* Sub-step 2: Verification uploads */}
                  {aboutSubStep === 2 && (
                    <>
                      <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                        {tr('signup.step3.sub2.whyWeAsk')}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub2.headshotLabel')}</Label>
                        <p className="text-xs text-muted-foreground">
                          {tr('signup.step3.sub2.headshotHint')}
                        </p>
                        <div className="flex items-center gap-3">
                          {headshotUrl ? (
                            <img src={headshotUrl} alt="Headshot preview" className="w-20 h-20 rounded-full object-cover border border-border" />
                          ) : (
                            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                              <ImageIcon className="h-6 w-6 text-muted-foreground" />
                            </div>
                          )}
                          <label className="flex-1 flex items-center justify-center gap-2 h-11 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/40 text-sm">
                            <Upload className="h-4 w-4" />
                            {isUploadingHeadshot ? tr('signup.step3.sub2.uploading') : headshotUrl ? tr('signup.step3.sub2.replacePhoto') : tr('signup.step3.sub2.uploadHeadshot')}
                            <input type="file" className="hidden" accept="image/jpeg,image/png" onChange={uploadHeadshot} disabled={isUploadingHeadshot} />
                          </label>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub2.govIdLabel')}</Label>
                        <label className="flex items-center justify-center gap-2 h-11 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/40 text-sm">
                          <IdCard className="h-4 w-4" />
                          {isUploadingGovId ? tr('signup.step3.sub2.uploading') : govIdPath ? tr('signup.step3.sub2.govIdReplace') : tr('signup.step3.sub2.govIdUpload')}
                          <input type="file" className="hidden" accept=".pdf,image/jpeg,image/png" onChange={uploadGovId} disabled={isUploadingGovId} />
                        </label>
                        <p className="text-xs text-muted-foreground">{tr('signup.step3.sub2.govIdStorageNote')}</p>
                      </div>
                    </>
                  )}

                  {/* Sub-step 3: License */}
                  {aboutSubStep === 3 && (
                    <>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub3.licenseTypeLabel')}</Label>
                        <Select onValueChange={(v) => aboutForm.setValue('licenseType', v)}>
                          <SelectTrigger><SelectValue placeholder={tr('signup.step3.sub3.licenseTypePlaceholder')} /></SelectTrigger>
                          <SelectContent>
                            {LICENSE_OPTIONS.map((opt) =>
                              opt.isHeader ? (
                                <div key={opt.value} className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground select-none">
                                  {opt.value}
                                </div>
                              ) : (
                                <SelectItem key={opt.value} value={opt.value}>{opt.value}</SelectItem>
                              )
                            )}
                          </SelectContent>
                        </Select>
                        {aboutForm.formState.errors.licenseType && <p className="text-sm text-destructive">{aboutForm.formState.errors.licenseType.message}</p>}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tr('signup.step3.sub3.worldwideNote')}
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub3.licenseNumberLabel')}</Label>
                          <Input placeholder={tr('signup.step3.sub3.licenseNumberPlaceholder')} {...aboutForm.register('licenseNumber')} />
                          {aboutForm.formState.errors.licenseNumber && <p className="text-sm text-destructive">{aboutForm.formState.errors.licenseNumber.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub3.licensingBodyLabel')}</Label>
                          <Input placeholder={tr('signup.step3.sub3.licensingBodyPlaceholder')} {...aboutForm.register('licensingBody')} />
                          {aboutForm.formState.errors.licensingBody && <p className="text-sm text-destructive">{aboutForm.formState.errors.licensingBody.message}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub3.licenseStateLabel')}</Label>
                          <Input placeholder={tr('signup.step3.sub3.licenseStatePlaceholder')} {...aboutForm.register('licenseState')} />
                          {aboutForm.formState.errors.licenseState && <p className="text-sm text-destructive">{aboutForm.formState.errors.licenseState.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub3.licenseExpiryLabel')}</Label>
                          <Input type="date" className="h-11 rounded-full px-4 text-base text-center" {...aboutForm.register('licenseExpiry')} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub3.yearsExperienceLabel')}</Label>
                          <Input type="number" inputMode="numeric" min="0" max="60" placeholder="5"
                            className="h-11 rounded-full px-4 text-base text-center"
                            {...aboutForm.register('yearsExperience')} />
                          {aboutForm.formState.errors.yearsExperience && <p className="text-sm text-destructive">{aboutForm.formState.errors.yearsExperience.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub3.yearsLicensedLabel')}</Label>
                          <Input type="number" inputMode="numeric" min="0" max="60" placeholder="3"
                            className="h-11 rounded-full px-4 text-base text-center"
                            {...aboutForm.register('yearsLicensed')} />
                          {aboutForm.formState.errors.yearsLicensed && <p className="text-sm text-destructive">{aboutForm.formState.errors.yearsLicensed.message}</p>}
                        </div>
                      </div>
                    </>
                  )}


                  {/* Sub-step 4: Education, Specialties, Modalities, Therapy types & Client age */}
                  {aboutSubStep === 4 && (
                    <>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub4.degreeLabel')}</Label>
                        <Input placeholder={tr('signup.step3.sub4.degreePlaceholder')} {...aboutForm.register('degree')} />
                        {aboutForm.formState.errors.degree && <p className="text-sm text-destructive">{aboutForm.formState.errors.degree.message}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub4.institutionLabel')}</Label>
                          <Input placeholder={tr('signup.step3.sub4.institutionPlaceholder')} {...aboutForm.register('institution')} />
                          {aboutForm.formState.errors.institution && <p className="text-sm text-destructive">{aboutForm.formState.errors.institution.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub4.graduationYearLabel')}</Label>
                          <Input type="number" min="1950" max={new Date().getFullYear()} placeholder={tr('signup.step3.sub4.graduationYearPlaceholder')} {...aboutForm.register('graduationYear')} />
                          {aboutForm.formState.errors.graduationYear && <p className="text-sm text-destructive">{aboutForm.formState.errors.graduationYear.message}</p>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub4.specialtiesLabel')}</Label>
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          {SPECIALTIES.map(s => {
                            const sel = selectedSpecialties.includes(s);
                            return (
                              <div key={s} onClick={() => toggleSpecialty(s)}
                                className={`flex items-center gap-2 p-2.5 rounded-md border cursor-pointer transition-colors ${sel ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                                <div className={`w-4 h-4 shrink-0 rounded-sm border flex items-center justify-center ${sel ? 'bg-primary border-primary' : 'border-muted-foreground'}`}>
                                  {sel && <Check className="w-3 h-3 text-primary-foreground" />}
                                </div>
                                <span className="text-sm leading-tight">{s}</span>
                              </div>
                            );
                          })}
                          {selectedSpecialties.filter(s => !SPECIALTIES.includes(s)).map(s => (
                            <div key={s} className="flex items-center gap-2 p-2.5 rounded-md border cursor-pointer transition-colors border-primary bg-primary/10">
                              <div className="w-4 h-4 shrink-0 rounded-sm border flex items-center justify-center bg-primary border-primary">
                                <Check className="w-3 h-3 text-primary-foreground" />
                              </div>
                              <span className="text-sm leading-tight flex-1">{s}</span>
                              <button type="button" onClick={(e) => { e.stopPropagation(); toggleSpecialty(s); }} className="text-muted-foreground hover:text-destructive ml-1 shrink-0">
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Input placeholder={tr('signup.step3.sub4.addSpecialtyPlaceholder')} value={customSpecialtyInput}
                            onChange={e => setCustomSpecialtyInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSpecialty(); } }}
                            className="flex-1" />
                          <Button type="button" variant="outline" size="sm" onClick={addCustomSpecialty} disabled={!customSpecialtyInput.trim()} className="shrink-0 gap-1">
                            <Plus className="w-4 h-4" /> {tr('signup.step3.sub4.add')}
                          </Button>
                        </div>
                        {aboutForm.formState.errors.specialties && <p className="text-sm text-destructive">{aboutForm.formState.errors.specialties.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub4.modalitiesLabel')}</Label>
                        <div className="flex flex-wrap gap-2">
                          {MODALITIES.map(m => (
                            <button key={m} type="button" onClick={() => toggleArrayValue('modalities', m)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedModalities.includes(m) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{m}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.modalities && <p className="text-sm text-destructive">{aboutForm.formState.errors.modalities.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub4.therapyTypesLabel')}</Label>
                        <div className="flex flex-wrap gap-2">
                          {THERAPY_TYPES.map(t => (
                            <button key={t.value} type="button" onClick={() => toggleArrayValue('therapyTypes', t.value)}
                              className={`text-xs px-3 py-1.5 rounded-full border ${selectedTherapyTypes.includes(t.value) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>
                              {t.label}
                            </button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.therapyTypes && <p className="text-sm text-destructive">{aboutForm.formState.errors.therapyTypes.message}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub4.minClientAgeLabel')}</Label>
                          <Input type="number" min="0" max="120" placeholder="18"
                            className="h-11 rounded-full px-4 text-base text-center"
                            {...aboutForm.register('minClientAge')} />
                          {aboutForm.formState.errors.minClientAge && <p className="text-sm text-destructive">{aboutForm.formState.errors.minClientAge.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub4.maxClientAgeLabel')}</Label>
                          <Input type="number" min="0" max="120" placeholder="99"
                            className="h-11 rounded-full px-4 text-base text-center"
                            {...aboutForm.register('maxClientAge')} />
                          {aboutForm.formState.errors.maxClientAge && <p className="text-sm text-destructive">{aboutForm.formState.errors.maxClientAge.message}</p>}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Sub-step 5: Profile */}
                  {aboutSubStep === 5 && (
                    <>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub5.bioLabel')}</Label>
                        <Textarea placeholder={tr('signup.step3.sub5.bioPlaceholder')} rows={6} {...aboutForm.register('bio')} />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span className="text-destructive">{aboutForm.formState.errors.bio?.message}</span>
                          <span>{(aboutForm.watch('bio') || '').length}/1200</span>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub5.countryLabel')}</Label>
                          <Input placeholder={tr('signup.step3.sub5.countryPlaceholder')} {...aboutForm.register('country')} />
                          {aboutForm.formState.errors.country && <p className="text-sm text-destructive">{aboutForm.formState.errors.country.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>{tr('signup.step3.sub5.timezoneLabel')}</Label>
                          <Input placeholder={tr('signup.step3.sub5.timezonePlaceholder')} {...aboutForm.register('timezone')} />
                          {aboutForm.formState.errors.timezone && <p className="text-sm text-destructive">{aboutForm.formState.errors.timezone.message}</p>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub5.languagesLabel')}</Label>
                        <div className="flex flex-wrap gap-2">
                          {LANGUAGES.map(l => (
                            <button key={l} type="button" onClick={() => toggleArrayValue('languages', l)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedLanguages.includes(l) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{l}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.languages && <p className="text-sm text-destructive">{aboutForm.formState.errors.languages.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub5.sessionFormatsLabel')}</Label>
                        <div className="flex flex-wrap gap-2">
                          {SESSION_FORMATS.map(f => (
                            <button key={f.value} type="button" onClick={() => toggleArrayValue('sessionFormats', f.value)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedSessionFormats.includes(f.value) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{f.label}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.sessionFormats && <p className="text-sm text-destructive">{aboutForm.formState.errors.sessionFormats.message}</p>}
                      </div>
                      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                        <Label className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> {tr('signup.step3.sub5.clientLocationsLabel')}</Label>
                        <p className="text-xs text-muted-foreground">{tr('signup.step3.sub5.clientLocationsHint')}</p>
                        <div className="flex flex-wrap gap-2">
                          {CLIENT_COUNTRY_OPTIONS.map(c => (
                            <button key={c} type="button" onClick={() => toggleArrayValue('acceptedClientCountries', c)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedAcceptedCountries.includes(c) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{c}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.acceptedClientCountries && <p className="text-sm text-destructive">{aboutForm.formState.errors.acceptedClientCountries.message}</p>}
                        <Textarea rows={2} placeholder={tr('signup.step3.sub5.clientLocationNotePlaceholder')} {...aboutForm.register('clientLocationNote')} />
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub5.whoIWorkWithLabel')}</Label>
                        <Textarea placeholder={tr('signup.step3.sub5.whoIWorkWithPlaceholder')} rows={3} {...aboutForm.register('whoIWorkWith')} />
                        {aboutForm.formState.errors.whoIWorkWith && <p className="text-sm text-destructive">{aboutForm.formState.errors.whoIWorkWith.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub5.availabilitySummaryLabel')}</Label>
                        <Textarea placeholder={tr('signup.step3.sub5.availabilitySummaryPlaceholder')} rows={2} {...aboutForm.register('availabilitySummary')} />
                        {aboutForm.formState.errors.availabilitySummary && <p className="text-sm text-destructive">{aboutForm.formState.errors.availabilitySummary.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>{tr('signup.step3.sub5.currencyRateLabel')}</Label>
                        <div className="flex gap-2">
                          <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                            <SelectTrigger className="w-36 shrink-0"><SelectValue placeholder={tr('signup.step3.sub5.currencyPlaceholder')} /></SelectTrigger>
                            <SelectContent>
                              {currencyOptions(tr).map(o => <SelectItem key={o.code} value={o.code}>{o.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <Input type="number" min="0" placeholder={tr('signup.step3.sub5.ratePlaceholder')} {...aboutForm.register('hourlyRate')} />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Sub-step 6: Client-facing essentials (required) + optional details */}
                  {aboutSubStep === 6 && (
                    <>
                      <div className="space-y-1.5">
                        <Label className="text-xs">{tr('signup.step3.sub6.welcomeMessageLabel')}</Label>
                        <Textarea rows={2} placeholder={tr('signup.step3.sub6.welcomeMessagePlaceholder')} {...aboutForm.register('welcomeMessage')} />
                        {aboutForm.formState.errors.welcomeMessage && (
                          <p className="text-xs text-destructive">{aboutForm.formState.errors.welcomeMessage.message}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">{tr('signup.step3.sub6.firstSessionLabel')}</Label>
                        <Textarea rows={3} {...aboutForm.register('firstSessionExpectations')} />
                        {aboutForm.formState.errors.firstSessionExpectations && (
                          <p className="text-xs text-destructive">{aboutForm.formState.errors.firstSessionExpectations.message}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">{tr('signup.step3.sub6.philosophyLabel')}</Label>
                        <Textarea rows={3} {...aboutForm.register('treatmentPhilosophy')} />
                        {aboutForm.formState.errors.treatmentPhilosophy && (
                          <p className="text-xs text-destructive">{aboutForm.formState.errors.treatmentPhilosophy.message}</p>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {tr('signup.step3.sub6.intro')}
                      </p>
                      <Accordion type="single" collapsible className="space-y-2">
                        <AccordionItem value="prof" className="rounded-lg border border-border px-3">
                          <AccordionTrigger className="text-sm py-3">{tr('signup.step3.sub6.professionalExtras')}</AccordionTrigger>
                          <AccordionContent className="space-y-3 pb-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.introVideoLabel')}</Label>
                              <Input placeholder={tr('signup.step3.sub6.introVideoPlaceholder')} {...aboutForm.register('introVideoUrl')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.certificationsLabel')}</Label>
                              <Textarea rows={2} placeholder={tr('signup.step3.sub6.certificationsPlaceholder')} {...aboutForm.register('additionalCertifications')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.membershipsLabel')}</Label>
                              <Textarea rows={2} placeholder={tr('signup.step3.sub6.membershipsPlaceholder')} {...aboutForm.register('memberships')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.awardsLabel')}</Label>
                              <Textarea rows={2} {...aboutForm.register('awards')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.publicationsLabel')}</Label>
                              <Textarea rows={2} {...aboutForm.register('publications')} />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="practice" className="rounded-lg border border-border px-3">
                          <AccordionTrigger className="text-sm py-3">{tr('signup.step3.sub6.practiceDetails')}</AccordionTrigger>
                          <AccordionContent className="space-y-3 pb-3">
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">{tr('signup.step3.sub6.slidingScaleLabel')}</Label>
                              <Switch checked={!!aboutForm.watch('slidingScale')} onCheckedChange={(v) => aboutForm.setValue('slidingScale', v)} />
                            </div>
                            {aboutForm.watch('slidingScale') && (
                              <Textarea rows={2} placeholder={tr('signup.step3.sub6.slidingScaleNotePlaceholder')} {...aboutForm.register('slidingScaleNote')} />
                            )}
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.insuranceLabel')}</Label>
                              <Input placeholder={tr('signup.step3.sub6.insurancePlaceholder')} {...aboutForm.register('insuranceAccepted')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.officeAddressLabel')}</Label>
                              <Input {...aboutForm.register('officeAddress')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.cancellationPolicyLabel')}</Label>
                              <Textarea rows={2} {...aboutForm.register('cancellationPolicy')} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <Label className="text-xs">{tr('signup.step3.sub6.sessionLengthLabel')}</Label>
                                <Input type="number" min="15" max="180" placeholder="50" {...aboutForm.register('sessionLengthMinutes')} />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs">{tr('signup.step3.sub6.responseTimeLabel')}</Label>
                                <Input type="number" min="1" max="168" placeholder="24" {...aboutForm.register('responseTimeHours')} />
                              </div>
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">{tr('signup.step3.sub6.eveningAvailabilityLabel')}</Label>
                              <Switch checked={!!aboutForm.watch('eveningAvailability')} onCheckedChange={(v) => aboutForm.setValue('eveningAvailability', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">{tr('signup.step3.sub6.weekendAvailabilityLabel')}</Label>
                              <Switch checked={!!aboutForm.watch('weekendAvailability')} onCheckedChange={(v) => aboutForm.setValue('weekendAvailability', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">{tr('signup.step3.sub6.freeConsultationLabel')}</Label>
                              <Switch checked={!!aboutForm.watch('freeConsultation')} onCheckedChange={(v) => aboutForm.setValue('freeConsultation', v)} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.accessibilityNotesLabel')}</Label>
                              <Textarea rows={2} placeholder={tr('signup.step3.sub6.accessibilityNotesPlaceholder')} {...aboutForm.register('accessibilityNotes')} />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="personal" className="rounded-lg border border-border px-3">
                          <AccordionTrigger className="text-sm py-3">{tr('signup.step3.sub6.personalInclusive')}</AccordionTrigger>
                          <AccordionContent className="space-y-3 pb-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.pronounsLabel')}</Label>
                              <Input placeholder={tr('signup.step3.sub6.pronounsPlaceholder')} {...aboutForm.register('pronouns')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.calendarPreferencesLabel')}</Label>
                              <Textarea rows={2} placeholder={tr('signup.step3.sub6.calendarPreferencesPlaceholder')} {...aboutForm.register('calendarPreferences')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">{tr('signup.step3.sub6.culturalExpertiseLabel')}</Label>
                              <Input placeholder={tr('signup.step3.sub6.culturalExpertisePlaceholder')} {...aboutForm.register('culturalExpertise')} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">{tr('signup.step3.sub6.lgbtqLabel')}</Label>
                              <Switch checked={!!aboutForm.watch('lgbtqAffirming')} onCheckedChange={(v) => aboutForm.setValue('lgbtqAffirming', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">{tr('signup.step3.sub6.faithBasedLabel')}</Label>
                              <Switch checked={!!aboutForm.watch('faithBased')} onCheckedChange={(v) => aboutForm.setValue('faithBased', v)} />
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </>
                  )}

                  {/* Sub-step 7: Supporting documents */}
                  {aboutSubStep === 7 && (
                    <>
                      <label className="flex flex-col items-center justify-center gap-2 w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-muted/40 transition-colors">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{isUploading ? tr('signup.step3.sub7.uploading') : tr('signup.step3.sub7.clickToUpload')}</span>
                        <input type="file" className="hidden" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileUpload} disabled={isUploading} />
                      </label>
                      {uploadedFiles.length > 0 && (
                        <div className="space-y-2">
                          {uploadedFiles.map(f => (
                            <div key={f.path} className="flex items-center justify-between gap-2 p-3 bg-muted/40 rounded-lg border border-border">
                              <div className="flex items-center gap-2 min-w-0">
                                <Paperclip className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span className="text-sm truncate">{f.name}</span>
                                <span className="text-xs text-muted-foreground shrink-0">({(f.size / 1024).toFixed(0)} KB)</span>
                              </div>
                              <button type="button" onClick={() => removeFile(f.path)} className="text-muted-foreground hover:text-destructive">
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">{tr('signup.step3.sub7.documentsOptional')}</p>
                    </>
                  )}


                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={handleAboutBack}>
                      <ArrowLeft className="h-4 w-4 mr-2" /> {tr('signup.step3.back')}
                    </Button>
                    <Button onClick={handleAboutNext} disabled={isUploading}>
                      {aboutSubStep < TOTAL_SUBSTEPS ? tr('signup.step3.next') : tr('signup.step3.continue')}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ── STEP 4: Agreement ── */}
            {step === 4 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileSignature className="h-5 w-5 text-primary" /> {tr('signup.step4.title')}
                  </CardTitle>
                  <CardDescription>
                    {tr('signup.step4.subtitle')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {AGREEMENT_ITEMS.map((item, i) => (
                    <div key={i} className={`flex items-start gap-3 p-4 rounded-lg border transition-colors ${
                      agreementChecked[i] ? 'border-primary/40 bg-primary/5' : 'border-border bg-muted/30'
                    }`}>
                      <Checkbox
                        id={`agree-${i}`}
                        checked={agreementChecked[i]}
                        onCheckedChange={(v) => {
                          const next = [...agreementChecked];
                          next[i] = Boolean(v);
                          setAgreementChecked(next);
                        }}
                        className="mt-0.5 shrink-0"
                      />
                      <label htmlFor={`agree-${i}`} className="text-sm text-foreground leading-relaxed cursor-pointer">
                        {item}
                        {i === 1 && (
                          <Link to="/terms" target="_blank" className="text-primary hover:underline ml-1">
                            {tr('signup.step4.viewTerms')}
                          </Link>
                        )}
                      </label>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(3)}>
                      <ArrowLeft className="h-4 w-4 mr-2" /> {tr('signup.step4.back')}
                    </Button>
                    <Button onClick={() => setStep(5)} disabled={!allAgreementChecked}>
                      {tr('signup.step4.next')} <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ── STEP 5: Submit ── */}
            {step === 5 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5 text-primary" /> {tr('signup.step5.title')}
                  </CardTitle>
                  <CardDescription>{tr('signup.step5.subtitle')}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Summary card */}
                  <div className="bg-muted/40 rounded-xl border border-border p-5 space-y-3">
                    <h3 className="font-semibold text-foreground text-sm">{tr('signup.step5.summaryTitle')}</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">{tr('signup.step5.name')}</p>
                        <p className="font-medium text-foreground">{aboutForm.getValues('fullName') || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">{tr('signup.step5.email')}</p>
                        <p className="font-medium text-foreground truncate">{userEmail || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">{tr('signup.step5.titleLabel')}</p>
                        <p className="font-medium text-foreground">{aboutForm.getValues('professionalTitle') || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">{tr('signup.step5.licence')}</p>
                        <p className="font-medium text-foreground">{aboutForm.getValues('licenseNumber') || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">{tr('signup.step5.specialties')}</p>
                        <p className="font-medium text-foreground">{(aboutForm.getValues('specialties') || []).slice(0, 3).join(', ')}{(aboutForm.getValues('specialties') || []).length > 3 ? '…' : ''}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">{tr('signup.step5.documents')}</p>
                        <p className="font-medium text-foreground">{tr('signup.step5.documentsUploaded', { count: uploadedFiles.length })}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">{tr('signup.step5.whatHappensNext')}</p>
                    <p>• {tr('signup.step5.next1')}</p>
                    <p>• {tr('signup.step5.next2')}</p>
                    <p>• {tr('signup.step5.next3')}</p>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(4)}>
                      <ArrowLeft className="h-4 w-4 mr-2" /> {tr('signup.step5.back')}
                    </Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                      {isSubmitting
                        ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />{tr('signup.step5.submitting')}</>
                        : <><Send className="h-4 w-4 mr-2" />{tr('signup.step5.submitApplication')}</>}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
