import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  User,
  FileText,
  GraduationCap,
  Sparkles,
  Check,
  Paperclip,
  X,
  Upload,
  Shield,
} from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import {
  BETWEEN_SESSION_OPTIONS,
  REVIEW_CADENCE_OPTIONS,
  type BetweenSessionModel,
  type ReviewCadence,
} from '@/lib/therapistBoundaries';
import {
  THERAPIST_AGREEMENT_BULLETS,
  THERAPIST_AGREEMENT_CHECKBOX_LABEL,
  THERAPIST_AGREEMENT_TITLE,
} from '@/config/therapistAgreement';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { CURRENCY_OPTIONS } from '@/lib/currencyUtils';
import { useTranslation } from 'react-i18next';
import { LICENSE_OPTIONS } from '@/config/therapistLicenseTypes';

import { FOCUS_AREAS } from '@/lib/therapistFocusAreas';
const SPECIALTIES = FOCUS_AREAS;

const applicationSchema = z.object({
  // Step 1: Personal Information
  fullName: z.string().min(2, 'Full name is required').max(100),
  phone: z.string().optional(),
  professionalTitle: z.string().min(2, 'Professional title is required').max(100),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),

  // Step 2: Professional License
  licenseType: z.string().min(1, 'License type is required'),
  licenseNumber: z.string().min(1, 'License number is required'),
  licenseState: z.string().min(1, 'State/Region is required'),
  licenseExpiry: z.string().optional(),
  yearsExperience: z.coerce.number().min(0, 'Invalid years').max(60, 'Invalid years'),

  // Step 3: Education & Specialties
  degree: z.string().optional(),
  institution: z.string().optional(),
  graduationYear: z.coerce.number().min(1950).max(new Date().getFullYear()).optional().or(z.literal('')),
  specialties: z.array(z.string()).min(1, 'Select at least one specialty'),
  customSpecialties: z.array(z.string()).optional(),

  // Step 4: Get Discovered by Clients — opt-in.
  // If wantsDiscovery = true, the fields below become required at validation time.
  wantsDiscovery: z.boolean().default(false),
  displayName: z.string().max(80).optional().or(z.literal('')),
  photoUrl: z.string().optional().or(z.literal('')),
  bio: z.string().max(500).optional().or(z.literal('')),
  location: z.string().max(120).optional().or(z.literal('')),
  sessionFormat: z.enum(['online', 'in_person', 'both']).optional(),
  languages: z.array(z.string()).optional().default([]),
  acceptingNewClients: z.boolean().default(true),
  // Optional
  pronouns: z.string().optional(),
  slidingScale: z.boolean().optional(),
  typicalAvailability: z.string().max(200).optional(),
  showAccreditationPublic: z.boolean().optional(),
  hourlyRate: z.coerce.number().min(0).optional().or(z.literal('')),


  // Step 5: Boundaries & Agreement
  betweenSessionModel: z.enum(['pre_session_only', 'reviews_summaries', 'occasional', 'per_client'], {
    required_error: 'Please choose how you want to use Theralink between sessions.',
  }),
  reviewCadence: z.enum(['before_appointments', 'weekly', 'on_demand', 'never'], {
    required_error: 'Please choose your review cadence.',
  }),
  boundariesNote: z.string().max(500).optional(),
  agreementAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Therapist Agreement to continue.' }),
  }),
});

type ApplicationFormData = z.infer<typeof applicationSchema>;

interface TherapistApplicationFormProps {
  userId: string;
  userEmail: string;
  onSuccess: () => void;
}

const STEPS = [
  { id: 1, title: 'Personal Info', icon: User },
  { id: 2, title: 'License', icon: FileText },
  { id: 3, title: 'Education', icon: GraduationCap },
  { id: 4, title: 'Profile', icon: Sparkles },
  { id: 5, title: 'Boundaries', icon: Shield },
  { id: 6, title: 'Documents', icon: Paperclip },
];
const TOTAL_STEPS = 6;

export function TherapistApplicationForm({ userId, userEmail, onSuccess }: TherapistApplicationFormProps) {
  const { t } = useTranslation('therapist');
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState('GBP');
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; path: string; size: number }[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      specialties: [],
      customSpecialties: [],
      languages: [],
      yearsExperience: 0,
      acceptingNewClients: true,
      slidingScale: false,
      showAccreditationPublic: false,
      wantsDiscovery: false,
      photoUrl: '',
    },
  });


  const selectedSpecialties = watch('specialties') || [];
  const customSpecialties = watch('customSpecialties') || [];
  const languages = watch('languages') || [];
  const photoUrl = watch('photoUrl');
  const [customSpecialtyInput, setCustomSpecialtyInput] = useState('');
  const [languageInput, setLanguageInput] = useState('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const toggleSpecialty = (specialty: string) => {
    const current = selectedSpecialties;
    if (current.includes(specialty)) {
      setValue('specialties', current.filter(s => s !== specialty));
    } else {
      setValue('specialties', [...current, specialty]);
    }
  };

  const addCustomSpecialty = () => {
    const val = customSpecialtyInput.trim();
    if (!val || customSpecialties.includes(val) || selectedSpecialties.includes(val)) return;
    setValue('customSpecialties', [...customSpecialties, val]);
    setCustomSpecialtyInput('');
  };
  const removeCustomSpecialty = (v: string) =>
    setValue('customSpecialties', customSpecialties.filter(s => s !== v));

  const addLanguage = () => {
    const val = languageInput.trim();
    if (!val || languages.includes(val)) return;
    setValue('languages', [...languages, val], { shouldValidate: true });
    setLanguageInput('');
  };
  const removeLanguage = (v: string) =>
    setValue('languages', languages.filter(l => l !== v), { shouldValidate: true });

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast({ title: 'Photo too large', description: 'Max 3MB.', variant: 'destructive' });
      return;
    }
    setIsUploadingPhoto(true);
    try {
      const path = `${userId}/profile-${Date.now()}-${file.name}`;
      const { error } = await supabase.storage.from('therapist-public-photos').upload(path, file, { upsert: true });
      if (error) throw error;
      const { data: pub } = supabase.storage.from('therapist-public-photos').getPublicUrl(path);
      setValue('photoUrl', pub.publicUrl, { shouldValidate: true });
    } catch (err: any) {
      toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
    } finally {
      setIsUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const validateStep = async (step: number): Promise<boolean> => {
    const wantsDiscovery = watch('wantsDiscovery');
    const fieldsPerStep: Record<number, (keyof ApplicationFormData)[]> = {
      1: ['fullName', 'professionalTitle'],
      2: ['licenseType', 'licenseNumber', 'licenseState', 'yearsExperience'],
      3: ['specialties'],
      // Step 4: only enforce discovery fields when the therapist opted in.
      4: wantsDiscovery
        ? ['displayName', 'photoUrl', 'bio', 'location', 'sessionFormat', 'languages']
        : [],
      5: ['betweenSessionModel', 'reviewCadence', 'agreementAccepted'],
    };
    if (step === 6) return true; // documents step is optional
    if (step === 4 && !wantsDiscovery) {
      // Manually run a lightweight check — no fields required.
      return true;
    }
    if (step === 4 && wantsDiscovery) {
      // Enforce longer bio requirement only when opting in.
      const bio = watch('bio') || '';
      const name = watch('displayName') || '';
      if (name.trim().length < 2 || !watch('photoUrl') || bio.length < 50 || !watch('location') || !watch('sessionFormat') || (watch('languages') || []).length < 1) {
        // trigger to surface field errors
        return await trigger(fieldsPerStep[step]);
      }
    }
    return await trigger(fieldsPerStep[step]);
  };


  const nextStep = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid && currentStep < TOTAL_STEPS) {
      setCurrentStep(currentStep + 1);
    }
  };




  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

    for (const file of Array.from(files)) {
      if (file.size > MAX_SIZE) {
        toast({ title: 'File too large', description: `${file.name} exceeds 5MB limit.`, variant: 'destructive' });
        continue;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast({ title: 'Invalid file type', description: `${file.name} must be PDF, JPG, or PNG.`, variant: 'destructive' });
        continue;
      }

      setIsUploading(true);
      try {
        const filePath = `${userId}/${Date.now()}_${file.name}`;
        const { error } = await supabase.storage
          .from('therapist-documents')
          .upload(filePath, file);

        if (error) throw error;

        setUploadedFiles(prev => [...prev, { name: file.name, path: filePath, size: file.size }]);
      } catch (err: any) {
        toast({ title: 'Upload failed', description: err.message, variant: 'destructive' });
      } finally {
        setIsUploading(false);
      }
    }
    // Reset input
    e.target.value = '';
  };

  const removeFile = async (filePath: string) => {
    try {
      await supabase.storage.from('therapist-documents').remove([filePath]);
      setUploadedFiles(prev => prev.filter(f => f.path !== filePath));
    } catch (err: any) {
      toast({ title: 'Could not remove file', description: err.message, variant: 'destructive' });
    }
  };

  const onSubmit = async (data: ApplicationFormData) => {
    setIsSubmitting(true);
    try {
      const { data: inserted, error } = await supabase
        .from('therapist_applications')
        .insert({
          user_id: userId,
          full_name: data.fullName,
          professional_title: data.professionalTitle,
          phone: data.phone || null,
          website: data.website || null,
          license_type: data.licenseType,
          license_number: data.licenseNumber,
          license_state: data.licenseState,
          license_expiry: data.licenseExpiry || null,
          years_experience: data.yearsExperience,
          degree: data.degree || null,
          institution: data.institution || null,
          graduation_year: data.graduationYear ? Number(data.graduationYear) : null,
          specialties: data.specialties,
          bio: data.bio || null,
          hourly_rate: data.hourlyRate ? Number(data.hourlyRate) : null,
          currency: selectedCurrency,
          attachment_urls: uploadedFiles.map(f => f.path),
        })
        .select('id')
        .single();

      if (error) throw error;

      // Persist boundaries + agreement acceptance. Discovery profile fields are
      // only written when the therapist opted in — otherwise we leave the public_*
      // mirrors alone so they can enable "Get Discovered by Clients" later in Settings.
      try {
        const baseUpdate: Record<string, unknown> = {
          between_session_model: data.betweenSessionModel,
          review_cadence: data.reviewCadence,
          boundaries_public_note: data.boundariesNote?.trim() || null,
          boundaries_configured_at: new Date().toISOString(),
          therapist_agreement_accepted_at: new Date().toISOString(),
          professional_title: data.professionalTitle,
          therapist_specialties: [...data.specialties, ...(data.customSpecialties || [])],
        };

        if (data.wantsDiscovery) {
          Object.assign(baseUpdate, {
            short_bio: data.bio,
            location: data.location,
            session_format: data.sessionFormat,
            languages: data.languages,
            accepting_new_clients: data.acceptingNewClients,
            pronouns: data.pronouns || null,
            typical_availability: data.typicalAvailability || null,
            sliding_scale: !!data.slidingScale,
            show_accreditation_public: !!data.showAccreditationPublic,
            public_display_name: data.displayName,
            public_photo_url: data.photoUrl,
            public_bio: data.bio,
            public_region: data.location,
            public_session_format: data.sessionFormat,
            public_languages: data.languages,
            public_accepting_clients: data.acceptingNewClients,
            public_pronouns: data.pronouns || null,
            public_availability: data.typicalAvailability || null,
            public_sliding_scale: !!data.slidingScale,
            public_focus_areas: [...data.specialties, ...(data.customSpecialties || [])],
            public_years_experience: data.yearsExperience,
            public_modality: data.professionalTitle,
            public_qualifications: data.degree || null,
            public_fee_amount: data.hourlyRate ? Number(data.hourlyRate) : null,
            public_fee_currency: selectedCurrency,
            discoverable_show_accreditation: !!data.showAccreditationPublic,
          });
        }

        await supabase.from('profiles').update(baseUpdate as any).eq('id', userId);
      } catch (_) { /* non-blocking */ }


      // Notify admins (non-blocking)
      try {
        if (inserted?.id) {
          await supabase.functions.invoke('notify-admins-therapist-application', {
            body: { applicationId: inserted.id },
          });
        }
      } catch (_) { /* non-blocking */ }

      toast({
        title: 'Application Submitted!',
        description: 'We\'ll review your application and get back to you soon.',
      });

      onSuccess();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit application.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div 
              className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                currentStep === step.id 
                  ? 'bg-primary text-primary-foreground' 
                  : currentStep > step.id 
                    ? 'bg-primary/20 text-primary'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              <step.icon className="h-4 w-4" />
              <span className="text-sm font-medium hidden sm:inline">{step.title}</span>
            </div>
            {index < STEPS.length - 1 && (
              <div className={`w-8 sm:w-12 h-0.5 mx-1 ${
                currentStep > step.id ? 'bg-primary' : 'bg-muted'
              }`} />
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>
              {currentStep === 1 && 'Personal Information'}
              {currentStep === 2 && 'Professional License'}
              {currentStep === 3 && 'Education & Specialties'}
              {currentStep === 4 && 'Get Discovered by Clients'}
              {currentStep === 5 && 'Your Boundaries'}
              {currentStep === 6 && 'Supporting Documents'}
            </CardTitle>
            <CardDescription>
              {currentStep === 1 && 'Tell us about yourself'}
              {currentStep === 2 && 'Your professional credentials'}
              {currentStep === 3 && 'Your background and areas of expertise'}
              {currentStep === 4 && "Choose whether you'd like to receive client referrals through Theralink"}
              {currentStep === 5 && 'Set how you want to use Theralink with clients between sessions'}
              {currentStep === 6 && 'Optional — upload your CV, license certificate, or other supporting documents'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    placeholder="Dr. Jane Smith"
                    {...register('fullName')}
                  />
                  {errors.fullName && (
                    <p className="text-sm text-destructive">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={userEmail}
                    disabled
                    className="bg-muted"
                  />
                  <p className="text-xs text-muted-foreground">From your account</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="+1 (555) 123-4567"
                    {...register('phone')}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="professionalTitle">Professional Title *</Label>
                  <Input
                    id="professionalTitle"
                    placeholder="Licensed Clinical Psychologist"
                    {...register('professionalTitle')}
                  />
                  {errors.professionalTitle && (
                    <p className="text-sm text-destructive">{errors.professionalTitle.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="website">Website / LinkedIn (optional)</Label>
                  <Input
                    id="website"
                    placeholder="https://linkedin.com/in/yourprofile"
                    {...register('website')}
                  />
                  {errors.website && (
                    <p className="text-sm text-destructive">{errors.website.message}</p>
                  )}
                </div>
              </>
            )}

            {/* Step 2: Professional License */}
            {currentStep === 2 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="licenseType">License Type *</Label>
                  <Select onValueChange={(value) => setValue('licenseType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your license type" />
                    </SelectTrigger>
                    <SelectContent>
                      {LICENSE_OPTIONS.map((opt) =>
                        opt.isHeader ? (
                          <div
                            key={opt.value}
                            className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground select-none"
                          >
                            {opt.value}
                          </div>
                        ) : (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.value}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                  {errors.licenseType && (
                    <p className="text-sm text-destructive">{errors.licenseType.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">License Number *</Label>
                    <Input
                      id="licenseNumber"
                      placeholder="e.g., MFT-12345"
                      {...register('licenseNumber')}
                    />
                    {errors.licenseNumber && (
                      <p className="text-sm text-destructive">{errors.licenseNumber.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="licenseState">State/Region *</Label>
                    <Input
                      id="licenseState"
                      placeholder="e.g., California"
                      {...register('licenseState')}
                    />
                    {errors.licenseState && (
                      <p className="text-sm text-destructive">{errors.licenseState.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="licenseExpiry">License Expiry Date</Label>
                    <Input
                      id="licenseExpiry"
                      type="date"
                      {...register('licenseExpiry')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="yearsExperience">Years of Experience *</Label>
                    <Input
                      id="yearsExperience"
                      type="number"
                      min="0"
                      max="60"
                      placeholder="5"
                      {...register('yearsExperience')}
                    />
                    {errors.yearsExperience && (
                      <p className="text-sm text-destructive">{errors.yearsExperience.message}</p>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* Step 3: Education & Specialties */}
            {currentStep === 3 && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="degree">Degree</Label>
                  <Input
                    id="degree"
                    placeholder="e.g., Master of Arts in Clinical Psychology"
                    {...register('degree')}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="institution">Institution</Label>
                    <Input
                      id="institution"
                      placeholder="University name"
                      {...register('institution')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="graduationYear">Graduation Year</Label>
                    <Input
                      id="graduationYear"
                      type="number"
                      min="1950"
                      max={new Date().getFullYear()}
                      placeholder="2015"
                      {...register('graduationYear')}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Specialties * (Select all that apply)</Label>
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-2">
                    {SPECIALTIES.map((specialty) => {
                      const isSelected = selectedSpecialties.includes(specialty);
                      return (
                        <div
                          key={specialty}
                          className={`flex items-center gap-2 p-3 rounded-md border cursor-pointer transition-colors ${
                            isSelected
                              ? 'border-primary bg-primary/10'
                              : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => toggleSpecialty(specialty)}
                        >
                          <div className={`w-4 h-4 shrink-0 rounded-sm border flex items-center justify-center transition-colors ${
                            isSelected ? 'bg-primary border-primary' : 'border-muted-foreground'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                          </div>
                          <span className="text-sm leading-tight">{specialty}</span>
                        </div>
                      );
                    })}
                  </div>
                  {errors.specialties && (
                    <p className="text-sm text-destructive">{errors.specialties.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Add your own specialty (optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      value={customSpecialtyInput}
                      onChange={(e) => setCustomSpecialtyInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomSpecialty(); } }}
                      placeholder="e.g., Perfectionism, Expat stress"
                    />
                    <Button type="button" variant="outline" onClick={addCustomSpecialty}>Add</Button>
                  </div>
                  {customSpecialties.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {customSpecialties.map((s) => (
                        <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full bg-primary/10 text-primary border border-primary/20">
                          {s}
                          <button type="button" onClick={() => removeCustomSpecialty(s)}><X className="h-3 w-3" /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Step 4: Get Discovered by Clients (opt-in) */}
            {currentStep === 4 && (
              <>
                <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        Would you like to receive client referrals through Theralink?
                      </p>
                      <p className="text-xs text-muted-foreground">
                        We'll use the details below to create your public profile. You can review and edit it before it's published — or turn this on later from Settings.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setValue('wantsDiscovery', true, { shouldValidate: false })}
                      className={`rounded-md border px-3 py-2 text-sm text-left transition ${
                        watch('wantsDiscovery')
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-border hover:bg-muted/50 text-muted-foreground'
                      }`}
                    >
                      Yes, make my profile discoverable
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue('wantsDiscovery', false, { shouldValidate: false })}
                      className={`rounded-md border px-3 py-2 text-sm text-left transition ${
                        !watch('wantsDiscovery')
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-border hover:bg-muted/50 text-muted-foreground'
                      }`}
                    >
                      Not now
                    </button>
                  </div>
                </div>

                {!watch('wantsDiscovery') && (
                  <p className="text-sm text-muted-foreground italic">
                    No problem — you'll skip the public profile fields and can enable this later.
                  </p>
                )}
              </>
            )}
            {currentStep === 4 && watch('wantsDiscovery') && (
              <>
                <div className="space-y-2">
                  <Label>Profile photo *</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 rounded-full bg-muted overflow-hidden flex items-center justify-center border border-border shrink-0">
                      {photoUrl ? (
                        <img src={photoUrl} alt="Profile" className="h-full w-full object-cover" />
                      ) : (
                        <User className="h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-border cursor-pointer hover:bg-muted/40 text-sm">
                      <Upload className="h-4 w-4" />
                      {isUploadingPhoto ? 'Uploading…' : photoUrl ? 'Replace photo' : 'Upload photo'}
                      <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} disabled={isUploadingPhoto} />
                    </label>
                  </div>
                  {errors.photoUrl && <p className="text-sm text-destructive">{errors.photoUrl.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="displayName">Public display name *</Label>
                  <Input id="displayName" placeholder="How clients will see your name" {...register('displayName')} />
                  {errors.displayName && <p className="text-sm text-destructive">{errors.displayName.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Short bio * (50–500 characters)</Label>
                  <Textarea
                    id="bio"
                    placeholder="Tell potential clients about your approach, philosophy, and what makes you unique as a therapist..."
                    rows={5}
                    {...register('bio')}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{errors.bio?.message}</span>
                    <span>{(watch('bio') || '').length}/500</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <Input id="location" placeholder="City, Country" {...register('location')} />
                    {errors.location && <p className="text-sm text-destructive">{errors.location.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Session format *</Label>
                    <Select value={watch('sessionFormat') || ''} onValueChange={(v) => setValue('sessionFormat', v as any, { shouldValidate: true })}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="online">Online</SelectItem>
                        <SelectItem value="in_person">In person</SelectItem>
                        <SelectItem value="both">Both</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.sessionFormat && <p className="text-sm text-destructive">{errors.sessionFormat.message as string}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Languages * (add at least one)</Label>
                  <div className="flex gap-2">
                    <Input
                      value={languageInput}
                      onChange={(e) => setLanguageInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLanguage(); } }}
                      placeholder="e.g., English"
                    />
                    <Button type="button" variant="outline" onClick={addLanguage}>Add</Button>
                  </div>
                  {languages.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {languages.map((l) => (
                        <span key={l} className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-full bg-primary/10 text-primary border border-primary/20">
                          {l}
                          <button type="button" onClick={() => removeLanguage(l)}><X className="h-3 w-3" /></button>
                        </span>
                      ))}
                    </div>
                  )}
                  {errors.languages && <p className="text-sm text-destructive">{errors.languages.message as string}</p>}
                </div>

                <div className="flex items-start gap-3 rounded-md border border-border p-3">
                  <Checkbox
                    checked={!!watch('acceptingNewClients')}
                    onCheckedChange={(v) => setValue('acceptingNewClients', v === true)}
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">Currently accepting new clients</p>
                    <p className="text-xs text-muted-foreground">You can change this any time from settings.</p>
                  </div>
                </div>

                <div className="rounded-lg border border-border p-4 space-y-4">
                  <p className="text-sm font-semibold text-foreground">Optional details</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="pronouns">Pronouns</Label>
                      <Input id="pronouns" placeholder="she/her" {...register('pronouns')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="typicalAvailability">Typical availability</Label>
                      <Input id="typicalAvailability" placeholder="Weekday evenings" {...register('typicalAvailability')} />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Currency & session fee</Label>
                    <div className="flex gap-2">
                      <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                        <SelectTrigger className="w-36 shrink-0"><SelectValue placeholder="Currency" /></SelectTrigger>
                        <SelectContent>
                          {CURRENCY_OPTIONS.map(opt => (
                            <SelectItem key={opt.code} value={opt.code}>{opt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input type="number" min="0" placeholder="150" {...register('hourlyRate')} />
                    </div>
                  </div>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <Checkbox
                      checked={!!watch('slidingScale')}
                      onCheckedChange={(v) => setValue('slidingScale', v === true)}
                    />
                    <span className="text-sm text-foreground">I offer a sliding scale</span>
                  </label>

                  <label className="flex items-start gap-2 cursor-pointer">
                    <Checkbox
                      checked={!!watch('showAccreditationPublic')}
                      onCheckedChange={(v) => setValue('showAccreditationPublic', v === true)}
                    />
                    <span className="text-sm text-foreground">
                      Show my accreditation on my public profile
                      <span className="block text-xs text-muted-foreground">Off by default — your registration number stays private and verified internally.</span>
                    </span>
                  </label>
                </div>
              </>
            )}

            {/* Step 5: Boundaries & Agreement */}
            {currentStep === 5 && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm">How would you like to use Theralink with your clients?</Label>
                  <RadioGroup
                    value={watch('betweenSessionModel') || ''}
                    onValueChange={(v) => setValue('betweenSessionModel', v as BetweenSessionModel, { shouldValidate: true })}
                  >
                    {BETWEEN_SESSION_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className="flex items-start gap-3 rounded-md border border-border p-3 cursor-pointer hover:bg-muted/40"
                      >
                        <RadioGroupItem value={opt.value} className="mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{opt.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{opt.description}</p>
                        </div>
                      </label>
                    ))}
                  </RadioGroup>
                  {errors.betweenSessionModel && (
                    <p className="text-sm text-destructive">{errors.betweenSessionModel.message as string}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">I review Theralink</Label>
                  <RadioGroup
                    value={watch('reviewCadence') || ''}
                    onValueChange={(v) => setValue('reviewCadence', v as ReviewCadence, { shouldValidate: true })}
                  >
                    {REVIEW_CADENCE_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className="flex items-start gap-3 rounded-md border border-border p-3 cursor-pointer hover:bg-muted/40"
                      >
                        <RadioGroupItem value={opt.value} className="mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-foreground">{opt.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{opt.clientCopy}</p>
                        </div>
                      </label>
                    ))}
                  </RadioGroup>
                  {errors.reviewCadence && (
                    <p className="text-sm text-destructive">{errors.reviewCadence.message as string}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="boundariesNote" className="text-sm">Public note for clients (optional)</Label>
                  <Textarea
                    id="boundariesNote"
                    placeholder="Anything else clients should know about how you work between sessions?"
                    rows={3}
                    maxLength={500}
                    {...register('boundariesNote')}
                  />
                </div>

                <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
                  <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                    <Shield className="h-4 w-4 text-primary" /> {THERAPIST_AGREEMENT_TITLE}
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1.5 list-disc pl-5">
                    {THERAPIST_AGREEMENT_BULLETS.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <Checkbox
                      checked={!!watch('agreementAccepted')}
                      onCheckedChange={(v) => setValue('agreementAccepted', (v === true) as true, { shouldValidate: true })}
                    />
                    <span className="text-sm text-foreground">{THERAPIST_AGREEMENT_CHECKBOX_LABEL}</span>
                  </label>
                  {errors.agreementAccepted && (
                    <p className="text-sm text-destructive">{errors.agreementAccepted.message as string}</p>
                  )}
                </div>
              </>
            )}

            {/* Step 6: Documents */}
            {currentStep === 6 && (
              <>
                <div className="space-y-3">
                  <Label>Accepted formats: PDF, JPG, PNG — max 5MB each</Label>
                  <label className="flex flex-col items-center justify-center gap-2 w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-muted/40 transition-colors">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {isUploading ? 'Uploading…' : 'Click to upload files'}
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                    />
                  </label>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">Uploaded files:</p>
                    {uploadedFiles.map((file) => (
                      <div key={file.path} className="flex items-center justify-between gap-2 p-3 bg-muted/40 rounded-lg border border-border">
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip className="h-4 w-4 text-muted-foreground shrink-0" />
                          <span className="text-sm text-foreground truncate">{file.name}</span>
                          <span className="text-xs text-muted-foreground shrink-0">({(file.size / 1024).toFixed(0)} KB)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(file.path)}
                          className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="bg-muted/50 rounded-lg p-4 mt-2">
                  <h4 className="font-medium text-foreground mb-2">Before you submit:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Your application will be reviewed by our team</li>
                    <li>• We may contact you for additional verification</li>
                    <li>• Approval typically takes 2-5 business days</li>
                  </ul>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          {currentStep < TOTAL_STEPS ? (
            <Button type="button" onClick={nextStep}>
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button type="submit" disabled={isSubmitting || isUploading}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Submit Application
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
