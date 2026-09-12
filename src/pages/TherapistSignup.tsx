import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  UserPlus, ShieldCheck, User, FileSignature, Send,
  Check, ArrowLeft, ArrowRight, Loader2,
  Upload, Paperclip, X, Eye, EyeOff,
  GraduationCap, FileText, Sparkles, Plus, IdCard, Image as ImageIcon, Globe,
} from 'lucide-react';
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
import { CURRENCY_OPTIONS } from '@/lib/currencyUtils';
import { LICENSE_OPTIONS } from '@/config/therapistLicenseTypes';

// ─── Constants ────────────────────────────────────────────────────────────────

const SPECIALTIES = [
  'Anxiety', 'Depression', 'Trauma & PTSD', 'Relationship Issues',
  'Family Therapy', 'Grief & Loss', 'Addiction & Recovery', 'Eating Disorders',
  'OCD', 'Stress Management', 'Self-Esteem', 'Life Transitions',
  'LGBTQ+ Issues', 'Anger Management', 'Career Counseling', 'Couples Therapy',
  'Child & Adolescent', 'Burnout',
];

const MODALITIES = ['CBT', 'DBT', 'ACT', 'EMDR', 'Psychodynamic', 'Person-centred', 'Integrative', 'Trauma-informed'];
const LANGUAGES = ['English', 'Spanish', 'French', 'German', 'Arabic', 'Hindi', 'Urdu', 'Portuguese', 'Italian', 'Mandarin'];
const CLIENT_COUNTRY_OPTIONS = ['United Kingdom', 'Ireland', 'United States', 'Canada', 'Australia', 'New Zealand', 'Nigeria', 'South Africa', 'India', 'Worldwide online'];
const SESSION_FORMATS = [
  { value: 'online', label: 'Online' },
  { value: 'in_person', label: 'In person' },
  { value: 'both', label: 'Online and in person' },
];
const THERAPY_TYPES = [
  { value: 'individual', label: 'Individual' },
  { value: 'couples', label: 'Couples' },
  { value: 'family', label: 'Family' },
  { value: 'group', label: 'Group' },
];

const SAFETY_ITEMS = [
  'I understand Theralink is a support tool, not a crisis service',
  'I accept clinical responsibility for clients I work with on this platform',
  'I will not use the platform with high-risk clients without additional in-person support',
  'I agree to maintain client confidentiality in line with my professional obligations',
  'I acknowledge that Theralink may audit platform activity for safety compliance',
];

const AGREEMENT_ITEMS = [
  'I confirm all credentials and information provided are accurate and can be verified',
  'I agree to the Theralink Therapist Terms of Service',
  'I understand my profile will only be visible to clients after approval',
  'I agree to respond to client messages within 48 hours',
];

// ─── Schemas ──────────────────────────────────────────────────────────────────

const accountSchema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const aboutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(100),
  phone: z.string().optional(),
  professionalTitle: z.string().min(2, 'Professional title is required').max(100),
  website: z.string().url('Enter a valid URL').optional().or(z.literal('')),
  licenseType: z.string().min(1, 'License type is required'),
  licenseNumber: z.string().min(1, 'License number is required'),
  licensingBody: z.string().min(2, 'Licensing body is required'),
  licenseState: z.string().min(1, 'State/Region is required'),
  licenseExpiry: z.string().optional(),
  yearsExperience: z.coerce.number().min(0).max(60),
  yearsLicensed: z.coerce.number().min(0).max(60),
  degree: z.string().min(2, 'Highest qualification is required'),
  institution: z.string().min(2, 'Awarding institution is required'),
  graduationYear: z.coerce.number({ invalid_type_error: 'Year of qualification is required' }).min(1950, 'Enter a valid year').max(new Date().getFullYear(), 'Enter a valid year'),
  specialties: z.array(z.string()).min(1, 'Select at least one specialty'),
  modalities: z.array(z.string()).min(1, 'Select at least one therapeutic modality'),
  therapyTypes: z.array(z.string()).min(1, 'Select at least one therapy type'),
  minClientAge: z.coerce.number().min(0).max(120),
  maxClientAge: z.coerce.number().min(0).max(120),
  languages: z.array(z.string()).min(1, 'Select at least one language'),
  sessionFormats: z.array(z.string()).min(1, 'Select at least one session format'),
  acceptedClientCountries: z.array(z.string()).min(1, 'Add at least one country or region where you can accept clients'),
  clientLocationNote: z.string().max(300).optional(),
  country: z.string().min(2, 'Country is required'),
  timezone: z.string().min(2, 'Timezone is required'),
  bio: z.string().min(150, 'Bio must be at least 150 characters').max(1200, 'Max 1200 characters'),
  whoIWorkWith: z.string().min(20, 'Please describe who you work best with').max(500),
  availabilitySummary: z.string().min(10, 'Please add a short availability summary').max(300),
  hourlyRate: z.coerce.number().min(1, 'Hourly rate is required'),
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
  welcomeMessage: z.string().optional(),
  firstSessionExpectations: z.string().optional(),
  treatmentPhilosophy: z.string().optional(),
  calendarPreferences: z.string().optional(),
  responseTimeHours: z.coerce.number().optional().or(z.literal('')),
  freeConsultation: z.boolean().optional(),
  lgbtqAffirming: z.boolean().optional(),
  faithBased: z.boolean().optional(),
  culturalExpertise: z.string().optional(),
});

type AccountFormData = z.infer<typeof accountSchema>;
type AboutFormData = z.infer<typeof aboutSchema>;

// ─── Wizard steps ─────────────────────────────────────────────────────────────

const WIZARD_STEPS = [
  { id: 1, label: 'Account',   icon: UserPlus },
  { id: 2, label: 'Safety',    icon: ShieldCheck },
  { id: 3, label: 'About You', icon: User },
  { id: 4, label: 'Agreement', icon: FileSignature },
  { id: 5, label: 'Submit',    icon: Send },
];

// ─── Helper: step indicator ────────────────────────────────────────────────────

function StepBar({ current }: { current: number }) {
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
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, profile, loading: authLoading } = useAuth();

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

  // Loop guard: if therapist already has a bio (credentialed), send to console
  useEffect(() => {
    if (!authLoading && user && profile && (profile as any)?.therapist_bio) {
      navigate('/therapist', { replace: true });
    }
  }, [user, profile, authLoading, navigate]);

  // If user already has an application row, route to the appropriate screen
  // (prevents UNIQUE(user_id) insert failure on re-submit)
  useEffect(() => {
    if (authLoading || !user) return;
    (async () => {
      const { data } = await supabase
        .from('therapist_applications')
        .select('status')
        .eq('user_id', user.id)
        .maybeSingle();
      if (!data) return;
      if (data.status === 'approved') navigate('/therapist', { replace: true });
      else if (data.status === 'pending') navigate('/therapist-pending', { replace: true });
      // rejected: allow the user to edit & resubmit here (handled in submit via upsert)
    })();
  }, [user, authLoading, navigate]);

  // If user is already logged in, skip step 1
  useEffect(() => {
    if (!authLoading && user) {
      setUserId(user.id);
      setUserEmail(user.email || '');
      setStep(2);
    }
  }, [user, authLoading]);

  // ── Forms ──────────────────────────────────────────────────────────────────

  const accountForm = useForm<AccountFormData>({ resolver: zodResolver(accountSchema) });
  const aboutForm = useForm<AboutFormData>({
    resolver: zodResolver(aboutSchema),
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
      if (!uid) throw new Error('Sign up succeeded but no user ID returned.');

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
      toast({ title: 'Sign up failed', description: err.message, variant: 'destructive' });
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
    6: [],
    7: [],
  };

  const TOTAL_SUBSTEPS = 7;

  const handleAboutNext = async () => {
    if (aboutSubStep === 2 && !headshotUrl) {
      toast({ title: 'Headshot required', description: 'Please upload a professional headshot to continue.', variant: 'destructive' });
      return;
    }
    if (aboutSubStep === 2 && !govIdPath) {
      toast({ title: 'Government ID required', description: 'Please upload a government-issued ID for verification.', variant: 'destructive' });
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
      toast({ title: 'Too large', description: 'Max 5 MB', variant: 'destructive' });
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
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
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
      toast({ title: 'Too large', description: 'Max 10 MB', variant: 'destructive' });
      return;
    }
    setIsUploadingGovId(true);
    try {
      const path = `${userId}/gov_id_${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('therapist-credentials').upload(path, file, { upsert: true });
      if (error) throw error;
      setGovIdPath(path);
    } catch (err: any) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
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
      if (file.size > MAX) { toast({ title: 'File too large', description: `${file.name} exceeds 5 MB`, variant: 'destructive' }); continue; }
      if (!ALLOWED.includes(file.type)) { toast({ title: 'Invalid type', description: `${file.name} must be PDF/JPG/PNG`, variant: 'destructive' }); continue; }
      setIsUploading(true);
      try {
        const path = `${userId}/${Date.now()}_${file.name}`;
        const { error } = await supabase.storage.from('therapist-documents').upload(path, file);
        if (error) throw error;
        setUploadedFiles(p => [...p, { name: file.name, path, size: file.size }]);
      } catch (err: any) {
        toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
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
      const msg = err?.message || 'Something went wrong. Please try again.';
      console.error('Therapist application submit failed:', err);
      let friendly = msg;
      if (/duplicate key|unique/i.test(msg)) {
        friendly = 'You already have an application on file. Refresh and you will be routed to its status page.';
      } else if (/malformed array literal/i.test(msg)) {
        friendly = "One of the list fields (specialties, modalities, languages, insurance, cultural expertise) contained unexpected text. Please re-open that step and re-select the items.";
      }
      toast({ title: 'Submission failed', description: friendly, variant: 'destructive' });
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
            <span className="font-semibold text-foreground">Theralink</span>
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/become-therapist')}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Overview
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
              <h2 className="text-2xl font-bold text-foreground">Application Submitted! 🎉</h2>
              <p className="text-muted-foreground max-w-sm mx-auto">
                Our team will review your credentials within usually within minutes, up to 24 hours. Keep an eye on your inbox. we'll notify you as soon as a decision is made.
              </p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                While you wait, you're welcome to use Theralink the way clients do. try a check in, explore the tools, see the experience from their side.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <Button variant="outline" onClick={() => navigate('/therapist-pending')}>View application status</Button>
                <Button
                  onClick={() => {
                    try { sessionStorage.setItem('therapist_preview_client', '1'); } catch {}
                    navigate('/dashboard?as=client');
                  }}
                >
                  Explore Theralink while you wait
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-foreground">Join as a Therapist</h1>
              <p className="text-muted-foreground text-sm mt-1">Complete all steps to submit your application for review</p>
            </div>

            <StepBar current={step} />

            {/* ── STEP 1: Create Account ── */}
            {step === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5 text-primary" /> Create Your Account
                  </CardTitle>
                  <CardDescription>Set up your Theralink login credentials</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateAccount} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email address *</Label>
                      <Input id="email" type="email" placeholder="you@example.com" {...accountForm.register('email')} />
                      {accountForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{accountForm.formState.errors.email.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Min. 8 characters"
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
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <div className="relative">
                        <Input
                          id="confirmPassword"
                          type={showConfirm ? 'text' : 'password'}
                          placeholder="Repeat your password"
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
                        Already have an account?{' '}
                        <Link to="/auth" className="text-primary hover:underline">Sign in</Link>
                      </p>
                      <Button type="submit" disabled={accountForm.formState.isSubmitting}>
                        {accountForm.formState.isSubmitting
                          ? <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          : null}
                        Next <ArrowRight className="h-4 w-4 ml-2" />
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
                    <ShieldCheck className="h-5 w-5 text-primary" /> Clinical Safety
                  </CardTitle>
                  <CardDescription>
                    Please read and confirm each statement before continuing. All items are required.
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
                        <ArrowLeft className="h-4 w-4 mr-2" /> Back
                      </Button>
                    )}
                    <Button onClick={() => setStep(3)} disabled={!allSafetyChecked}>
                      Next <ArrowRight className="h-4 w-4 ml-2" />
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
                      <User className="h-5 w-5 text-primary" /> About You
                    </CardTitle>
                    <span className="text-xs text-muted-foreground">{aboutSubStep} / {TOTAL_SUBSTEPS}</span>
                  </div>
                  <CardDescription>
                    {aboutSubStep === 1 && 'Personal information'}
                    {aboutSubStep === 2 && 'Identity & verification (headshot + government ID)'}
                    {aboutSubStep === 3 && 'Professional licence details'}
                    {aboutSubStep === 4 && 'Specialties, modalities & who you work with'}
                    {aboutSubStep === 5 && 'Public profile: bio, formats, availability, rate'}
                    {aboutSubStep === 6 && 'Optional details — everything below is skippable'}
                    {aboutSubStep === 7 && 'Supporting documents (optional)'}
                  </CardDescription>
                  {/* Sub-step pills */}
                  <div className="flex gap-1.5 pt-1">
                    {[
                      { n: 1, icon: User },
                      { n: 2, icon: IdCard },
                      { n: 3, icon: FileText },
                      { n: 4, icon: GraduationCap },
                      { n: 5, icon: Sparkles },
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
                        <Label>Full Name *</Label>
                        <Input placeholder="Dr. Jane Smith" {...aboutForm.register('fullName')} />
                        {aboutForm.formState.errors.fullName && <p className="text-sm text-destructive">{aboutForm.formState.errors.fullName.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={userEmail} disabled className="bg-muted" />
                        <p className="text-xs text-muted-foreground">From your account</p>
                      </div>
                      <div className="space-y-2">
                        <Label>Phone Number</Label>
                        <Input placeholder="+1 (555) 123-4567" {...aboutForm.register('phone')} />
                      </div>
                      <div className="space-y-2">
                        <Label>Professional Title *</Label>
                        <Input placeholder="Licensed Clinical Psychologist" {...aboutForm.register('professionalTitle')} />
                        {aboutForm.formState.errors.professionalTitle && <p className="text-sm text-destructive">{aboutForm.formState.errors.professionalTitle.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Website / LinkedIn (optional)</Label>
                        <Input placeholder="https://linkedin.com/in/yourprofile" {...aboutForm.register('website')} />
                        {aboutForm.formState.errors.website && <p className="text-sm text-destructive">{aboutForm.formState.errors.website.message}</p>}
                      </div>
                    </>
                  )}

                  {/* Sub-step 2: Verification uploads */}
                  {aboutSubStep === 2 && (
                    <>
                      <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
                        Why we ask: your headshot builds trust with clients on your public profile, and a government ID is required to verify your identity before we approve your practice.
                      </div>
                      <div className="space-y-2">
                        <Label>Professional headshot *</Label>
                        <p className="text-xs text-muted-foreground">
                          This must be a clear photo of yourself, face visible, no logos, avatars or group photos.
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
                            {isUploadingHeadshot ? 'Uploading…' : headshotUrl ? 'Replace photo' : 'Upload headshot (JPG/PNG, max 5 MB)'}
                            <input type="file" className="hidden" accept="image/jpeg,image/png" onChange={uploadHeadshot} disabled={isUploadingHeadshot} />
                          </label>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Government-issued ID *</Label>
                        <label className="flex items-center justify-center gap-2 h-11 border border-dashed border-border rounded-lg cursor-pointer hover:bg-muted/40 text-sm">
                          <IdCard className="h-4 w-4" />
                          {isUploadingGovId ? 'Uploading…' : govIdPath ? 'ID uploaded — click to replace' : 'Upload passport / driver licence (PDF/JPG/PNG, max 10 MB)'}
                          <input type="file" className="hidden" accept=".pdf,image/jpeg,image/png" onChange={uploadGovId} disabled={isUploadingGovId} />
                        </label>
                        <p className="text-xs text-muted-foreground">Stored privately; only visible to Theralink admins during review.</p>
                      </div>
                    </>
                  )}

                  {/* Sub-step 3: License */}
                  {aboutSubStep === 3 && (
                    <>
                      <div className="space-y-2">
                        <Label>Licence Type *</Label>
                        <Select onValueChange={(v) => aboutForm.setValue('licenseType', v)}>
                          <SelectTrigger><SelectValue placeholder="Select licence type" /></SelectTrigger>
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
                        Practising outside the UK? You're welcome here. Theralink is used by
                        practitioners worldwide. enter your local regulator or registration body below.
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Licence Number *</Label>
                          <Input placeholder="MFT-12345" {...aboutForm.register('licenseNumber')} />
                          {aboutForm.formState.errors.licenseNumber && <p className="text-sm text-destructive">{aboutForm.formState.errors.licenseNumber.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Licensing body *</Label>
                          <Input placeholder="e.g. BACP, HCPC, APA, PSI, AHPRA, your local regulator" {...aboutForm.register('licensingBody')} />
                          {aboutForm.formState.errors.licensingBody && <p className="text-sm text-destructive">{aboutForm.formState.errors.licensingBody.message}</p>}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>State / Region *</Label>
                          <Input placeholder="e.g. California, Ontario, Lagos, n/a" {...aboutForm.register('licenseState')} />
                          {aboutForm.formState.errors.licenseState && <p className="text-sm text-destructive">{aboutForm.formState.errors.licenseState.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Licence Expiry</Label>
                          <Input type="date" className="h-11 rounded-full px-4 text-base text-center" {...aboutForm.register('licenseExpiry')} />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Years experience *</Label>
                          <Input type="number" inputMode="numeric" min="0" max="60" placeholder="5"
                            className="h-11 rounded-full px-4 text-base text-center"
                            {...aboutForm.register('yearsExperience')} />
                          {aboutForm.formState.errors.yearsExperience && <p className="text-sm text-destructive">{aboutForm.formState.errors.yearsExperience.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Years licensed *</Label>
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
                        <Label>Highest qualification *</Label>
                        <Input placeholder="Master of Arts in Clinical Psychology" {...aboutForm.register('degree')} />
                        {aboutForm.formState.errors.degree && <p className="text-sm text-destructive">{aboutForm.formState.errors.degree.message}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Institution *</Label>
                          <Input placeholder="University name" {...aboutForm.register('institution')} />
                          {aboutForm.formState.errors.institution && <p className="text-sm text-destructive">{aboutForm.formState.errors.institution.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Year qualified *</Label>
                          <Input type="number" min="1950" max={new Date().getFullYear()} placeholder="2015" {...aboutForm.register('graduationYear')} />
                          {aboutForm.formState.errors.graduationYear && <p className="text-sm text-destructive">{aboutForm.formState.errors.graduationYear.message}</p>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Specialties * (select all that apply)</Label>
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
                          <Input placeholder="Add a custom specialty…" value={customSpecialtyInput}
                            onChange={e => setCustomSpecialtyInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSpecialty(); } }}
                            className="flex-1" />
                          <Button type="button" variant="outline" size="sm" onClick={addCustomSpecialty} disabled={!customSpecialtyInput.trim()} className="shrink-0 gap-1">
                            <Plus className="w-4 h-4" /> Add
                          </Button>
                        </div>
                        {aboutForm.formState.errors.specialties && <p className="text-sm text-destructive">{aboutForm.formState.errors.specialties.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Therapeutic modalities *</Label>
                        <div className="flex flex-wrap gap-2">
                          {MODALITIES.map(m => (
                            <button key={m} type="button" onClick={() => toggleArrayValue('modalities', m)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedModalities.includes(m) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{m}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.modalities && <p className="text-sm text-destructive">{aboutForm.formState.errors.modalities.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Therapy types offered *</Label>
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
                          <Label>Minimum client age *</Label>
                          <Input type="number" min="0" max="120" placeholder="18"
                            className="h-11 rounded-full px-4 text-base text-center"
                            {...aboutForm.register('minClientAge')} />
                          {aboutForm.formState.errors.minClientAge && <p className="text-sm text-destructive">{aboutForm.formState.errors.minClientAge.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Maximum client age *</Label>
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
                        <Label>Professional Bio * (150–1200 characters)</Label>
                        <Textarea placeholder="Tell potential clients about your approach, philosophy, and what makes you unique as a therapist..." rows={6} {...aboutForm.register('bio')} />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span className="text-destructive">{aboutForm.formState.errors.bio?.message}</span>
                          <span>{(aboutForm.watch('bio') || '').length}/1200</span>
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Country *</Label>
                          <Input placeholder="Any country. e.g. United Kingdom, Ireland, USA, Nigeria" {...aboutForm.register('country')} />
                          {aboutForm.formState.errors.country && <p className="text-sm text-destructive">{aboutForm.formState.errors.country.message}</p>}
                        </div>
                        <div className="space-y-2">
                          <Label>Timezone *</Label>
                          <Input placeholder="Europe/London" {...aboutForm.register('timezone')} />
                          {aboutForm.formState.errors.timezone && <p className="text-sm text-destructive">{aboutForm.formState.errors.timezone.message}</p>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Languages spoken *</Label>
                        <div className="flex flex-wrap gap-2">
                          {LANGUAGES.map(l => (
                            <button key={l} type="button" onClick={() => toggleArrayValue('languages', l)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedLanguages.includes(l) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{l}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.languages && <p className="text-sm text-destructive">{aboutForm.formState.errors.languages.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Session formats *</Label>
                        <div className="flex flex-wrap gap-2">
                          {SESSION_FORMATS.map(f => (
                            <button key={f.value} type="button" onClick={() => toggleArrayValue('sessionFormats', f.value)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedSessionFormats.includes(f.value) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{f.label}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.sessionFormats && <p className="text-sm text-destructive">{aboutForm.formState.errors.sessionFormats.message}</p>}
                      </div>
                      <div className="space-y-2 rounded-xl border border-border bg-muted/20 p-3">
                        <Label className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> Where can clients be based? *</Label>
                        <p className="text-xs text-muted-foreground">Choose the locations where your licence, insurance, and professional rules allow you to accept clients.</p>
                        <div className="flex flex-wrap gap-2">
                          {CLIENT_COUNTRY_OPTIONS.map(c => (
                            <button key={c} type="button" onClick={() => toggleArrayValue('acceptedClientCountries', c)} className={`text-xs px-3 py-1.5 rounded-full border ${selectedAcceptedCountries.includes(c) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-accent'}`}>{c}</button>
                          ))}
                        </div>
                        {aboutForm.formState.errors.acceptedClientCountries && <p className="text-sm text-destructive">{aboutForm.formState.errors.acceptedClientCountries.message}</p>}
                        <Textarea rows={2} placeholder="Optional note. e.g. I work online with UK and Ireland clients, and internationally where local rules allow." {...aboutForm.register('clientLocationNote')} />
                      </div>
                      <div className="space-y-2">
                        <Label>Who do you work best with? *</Label>
                        <Textarea placeholder="Describe the clients, concerns, or contexts where your work is strongest." rows={3} {...aboutForm.register('whoIWorkWith')} />
                        {aboutForm.formState.errors.whoIWorkWith && <p className="text-sm text-destructive">{aboutForm.formState.errors.whoIWorkWith.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Availability summary *</Label>
                        <Textarea placeholder="e.g. Weekday evenings online, Tuesday and Thursday afternoons in person." rows={2} {...aboutForm.register('availabilitySummary')} />
                        {aboutForm.formState.errors.availabilitySummary && <p className="text-sm text-destructive">{aboutForm.formState.errors.availabilitySummary.message}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label>Currency & Hourly Rate *</Label>
                        <div className="flex gap-2">
                          <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                            <SelectTrigger className="w-36 shrink-0"><SelectValue placeholder="Currency" /></SelectTrigger>
                            <SelectContent>
                              {CURRENCY_OPTIONS.map(o => <SelectItem key={o.code} value={o.code}>{o.label}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <Input type="number" min="0" placeholder="150" {...aboutForm.register('hourlyRate')} />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Sub-step 6: Optional details */}
                  {aboutSubStep === 6 && (
                    <>
                      <p className="text-xs text-muted-foreground">
                        Everything here is optional. Fields you fill in will appear on your public profile and help clients decide if you're the right fit.
                      </p>
                      <Accordion type="single" collapsible className="space-y-2">
                        <AccordionItem value="prof" className="rounded-lg border border-border px-3">
                          <AccordionTrigger className="text-sm py-3">Professional extras</AccordionTrigger>
                          <AccordionContent className="space-y-3 pb-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">Intro video URL</Label>
                              <Input placeholder="https://youtube.com/…" {...aboutForm.register('introVideoUrl')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Additional certifications</Label>
                              <Textarea rows={2} placeholder="EMDR Level 2, Gottman Method Level 3…" {...aboutForm.register('additionalCertifications')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Memberships</Label>
                              <Textarea rows={2} placeholder="BACP member, APA member…" {...aboutForm.register('memberships')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Awards</Label>
                              <Textarea rows={2} {...aboutForm.register('awards')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Publications</Label>
                              <Textarea rows={2} {...aboutForm.register('publications')} />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="practice" className="rounded-lg border border-border px-3">
                          <AccordionTrigger className="text-sm py-3">Practice details</AccordionTrigger>
                          <AccordionContent className="space-y-3 pb-3">
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">Sliding-scale pricing</Label>
                              <Switch checked={!!aboutForm.watch('slidingScale')} onCheckedChange={(v) => aboutForm.setValue('slidingScale', v)} />
                            </div>
                            {aboutForm.watch('slidingScale') && (
                              <Textarea rows={2} placeholder="Briefly describe your sliding-scale offer" {...aboutForm.register('slidingScaleNote')} />
                            )}
                            <div className="space-y-1.5">
                              <Label className="text-xs">Insurance accepted (comma-separated)</Label>
                              <Input placeholder="Aetna, BUPA, Cigna" {...aboutForm.register('insuranceAccepted')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Office address</Label>
                              <Input {...aboutForm.register('officeAddress')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Cancellation policy</Label>
                              <Textarea rows={2} {...aboutForm.register('cancellationPolicy')} />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="space-y-1.5">
                                <Label className="text-xs">Session length (min)</Label>
                                <Input type="number" min="15" max="180" placeholder="50" {...aboutForm.register('sessionLengthMinutes')} />
                              </div>
                              <div className="space-y-1.5">
                                <Label className="text-xs">Avg response time (hrs)</Label>
                                <Input type="number" min="1" max="168" placeholder="24" {...aboutForm.register('responseTimeHours')} />
                              </div>
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">Evening availability</Label>
                              <Switch checked={!!aboutForm.watch('eveningAvailability')} onCheckedChange={(v) => aboutForm.setValue('eveningAvailability', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">Weekend availability</Label>
                              <Switch checked={!!aboutForm.watch('weekendAvailability')} onCheckedChange={(v) => aboutForm.setValue('weekendAvailability', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">Free initial consultation</Label>
                              <Switch checked={!!aboutForm.watch('freeConsultation')} onCheckedChange={(v) => aboutForm.setValue('freeConsultation', v)} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Accessibility notes</Label>
                              <Textarea rows={2} placeholder="e.g. Wheelchair accessible office, captioned video sessions" {...aboutForm.register('accessibilityNotes')} />
                            </div>
                          </AccordionContent>
                        </AccordionItem>

                        <AccordionItem value="personal" className="rounded-lg border border-border px-3">
                          <AccordionTrigger className="text-sm py-3">Personal & inclusive details</AccordionTrigger>
                          <AccordionContent className="space-y-3 pb-3">
                            <div className="space-y-1.5">
                              <Label className="text-xs">Pronouns</Label>
                              <Input placeholder="she/her, he/him, they/them" {...aboutForm.register('pronouns')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Welcome message</Label>
                              <Textarea rows={2} placeholder="A short greeting shown at the top of your profile" {...aboutForm.register('welcomeMessage')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">What to expect in the first session</Label>
                              <Textarea rows={3} {...aboutForm.register('firstSessionExpectations')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Treatment philosophy</Label>
                              <Textarea rows={3} {...aboutForm.register('treatmentPhilosophy')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Calendar preferences</Label>
                              <Textarea rows={2} placeholder="e.g. Booking at least 24h in advance" {...aboutForm.register('calendarPreferences')} />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-xs">Cultural expertise (comma-separated)</Label>
                              <Input placeholder="South Asian diaspora, MENA cultures" {...aboutForm.register('culturalExpertise')} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">LGBTQ+ affirming</Label>
                              <Switch checked={!!aboutForm.watch('lgbtqAffirming')} onCheckedChange={(v) => aboutForm.setValue('lgbtqAffirming', v)} />
                            </div>
                            <div className="flex items-center justify-between rounded-md border border-border p-2.5">
                              <Label className="text-sm">Faith-based practice</Label>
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
                        <span className="text-sm text-muted-foreground">{isUploading ? 'Uploading…' : 'Click to upload (PDF, JPG, PNG. max 5 MB)'}</span>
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
                      <p className="text-xs text-muted-foreground">Documents are optional but may speed up your review.</p>
                    </>
                  )}


                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={handleAboutBack}>
                      <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>
                    <Button onClick={handleAboutNext} disabled={isUploading}>
                      {aboutSubStep < TOTAL_SUBSTEPS ? 'Next' : 'Continue'}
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
                    <FileSignature className="h-5 w-5 text-primary" /> Platform Agreement
                  </CardTitle>
                  <CardDescription>
                    Please read and confirm each item. All are required to submit.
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
                            View Terms →
                          </Link>
                        )}
                      </label>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(3)}>
                      <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>
                    <Button onClick={() => setStep(5)} disabled={!allAgreementChecked}>
                      Next <ArrowRight className="h-4 w-4 ml-2" />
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
                    <Send className="h-5 w-5 text-primary" /> Review & Submit
                  </CardTitle>
                  <CardDescription>Check your details below, then submit your application for review.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Summary card */}
                  <div className="bg-muted/40 rounded-xl border border-border p-5 space-y-3">
                    <h3 className="font-semibold text-foreground text-sm">Application Summary</h3>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Name</p>
                        <p className="font-medium text-foreground">{aboutForm.getValues('fullName') || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Email</p>
                        <p className="font-medium text-foreground truncate">{userEmail || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Title</p>
                        <p className="font-medium text-foreground">{aboutForm.getValues('professionalTitle') || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Licence</p>
                        <p className="font-medium text-foreground">{aboutForm.getValues('licenseNumber') || '.'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Specialties</p>
                        <p className="font-medium text-foreground">{(aboutForm.getValues('specialties') || []).slice(0, 3).join(', ')}{(aboutForm.getValues('specialties') || []).length > 3 ? '…' : ''}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Documents</p>
                        <p className="font-medium text-foreground">{uploadedFiles.length} uploaded</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 text-sm text-muted-foreground space-y-1">
                    <p className="font-medium text-foreground">What happens next?</p>
                    <p>• Our team reviews your application within usually within minutes, up to 24 hours</p>
                    <p>• We may reach out for additional verification</p>
                    <p>• You'll be notified by email once a decision is made</p>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button variant="outline" onClick={() => setStep(4)}>
                      <ArrowLeft className="h-4 w-4 mr-2" /> Back
                    </Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting}>
                      {isSubmitting
                        ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />Submitting…</>
                        : <><Send className="h-4 w-4 mr-2" />Submit Application</>}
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
