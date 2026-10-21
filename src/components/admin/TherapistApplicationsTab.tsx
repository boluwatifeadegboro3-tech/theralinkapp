import { useState, useEffect } from 'react';
import { format } from '@/lib/dateFormat';
import { CURRENCY_SYMBOLS } from '@/lib/currencyUtils';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User,
  Mail,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Phone,
  Globe,
  Award,
  GraduationCap,
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import {
  ApplicationFullDetail,
  type ApplicantProfileExtras,
  type ApplicantCredential,
} from './ApplicationFullDetail';
import { ApplicationReviewPanel } from './ApplicationReviewPanel';
import { reviewApplication, missingRequired } from '@/lib/applicationReview';

const checksFor = (a: Application) =>
  reviewApplication(a as unknown as Record<string, unknown>, (a.extras ?? {}) as unknown as Record<string, unknown>);


interface Application {
  id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected';
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  rejection_reason: string | null;
  // New fields
  full_name: string | null;
  professional_title: string | null;
  phone: string | null;
  website: string | null;
  license_type: string | null;
  license_number: string | null;
  license_state: string | null;
  license_expiry: string | null;
  years_experience: number | null;
  degree: string | null;
  institution: string | null;
  graduation_year: number | null;
  specialties: string[] | null;
  bio: string | null;
  hourly_rate: number | null;
  currency: string | null;
  headshot_url: string | null;
  government_id_url: string | null;
  attachment_urls: string[] | null;
  extras?: ApplicantProfileExtras | null;
  credential?: ApplicantCredential | null;
  profile?: {
    email: string;
    nickname: string | null;
  };
}


/** Field names already rendered in the structured sections above. */
const RENDERED_FIELDS = new Set([
  'id', 'user_id', 'status', 'submitted_at', 'reviewed_at', 'reviewed_by', 'created_at', 'updated_at',
  'rejection_reason', 'extras', 'credential', 'profile', 'full_name', 'professional_title', 'phone',
  'website', 'license_type', 'license_number', 'license_state', 'license_expiry', 'years_experience',
  'degree', 'institution', 'graduation_year', 'specialties', 'bio', 'hourly_rate', 'currency',
  'headshot_url', 'government_id_url', 'attachment_urls',
]);

function humanLabel(key: string) {
  return key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

/** Milestone each submitted field belongs to, so answers read in order. */
const FIELD_GROUP: Record<string, number> = {
  nickname: 1, practice_modality: 1, current_client_count: 1, between_session_challenges: 1, referral_source: 1,
  licensing_body: 2, years_licensed: 2, accreditation_body: 2, accreditation_number: 2, public_qualifications: 2,
  public_years_experience: 2, discoverable_show_accreditation: 2, insurance_provider: 2,
  public_display_name: 3, public_pronouns: 3, public_modality: 3, public_region: 3, public_bio: 3, therapist_bio: 3,
  public_focus_areas: 3, public_languages: 3, public_session_format: 3, public_fee_amount: 3, public_fee_currency: 3,
  public_sliding_scale: 3, public_availability: 3, public_accepting_clients: 3, public_photo_url: 3,
  therapist_modalities: 3, therapist_how_i_work: 3, therapist_fees_note: 3, availability_summary: 3, typical_availability: 3,
  education_details: 4, education: 4, additional_certifications: 4, professional_memberships: 4, memberships: 4,
  intro_video_url: 5, profile_banner_url: 5, practice_website: 5, social_links: 5,
  office_address: 6, insurance_accepted: 6, session_length_minutes: 6, cancellation_policy: 6, accessibility_info: 6,
  avg_response_time: 6, evening_weekend_availability: 6, free_consultation: 6,
  between_session_model: 7, review_cadence: 7, welcome_message: 7, first_session_expectations: 7, treatment_philosophy: 7,
  lgbtq_affirming: 8, faith_based: 8, cultural_expertise: 8,
};
const GROUP_TITLES = ['', 'Professional profile', 'Credentials and identity', 'Practice profile', 'Education and training',
  'Media and web', 'Practice details', 'Client experience', 'Inclusivity and specialisation', 'Other answers'];
const SKIP_EXTRA = new Set(['id', 'email', 'licensing_body_dup']);

function formatValue(value: unknown, t: (k: string) => string): string {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? t('therapistApplications.booleanYes') : t('therapistApplications.booleanNo');
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).filter(([, v]) => v).map(([k, v]) => `${humanLabel(k)}: ${String(v)}`).join(' · ');
  }
  return String(value);
}

/**
 * Every answer the therapist submitted (application + profile), grouped by
 * onboarding milestone, so admins can read the whole application in order.
 */
function AllSubmittedAnswers({ application, t }: { application: Application; t: (key: string) => string }) {
  const merged: Record<string, unknown> = {};
  const add = (src: Record<string, unknown> | null | undefined, skip: (k: string) => boolean) => {
    for (const [k, v] of Object.entries(src ?? {})) {
      if (skip(k) || v === null || v === undefined || v === '') continue;
      if (Array.isArray(v) && v.length === 0) continue;
      if (typeof v === 'object' && !Array.isArray(v) && Object.values(v as object).every((x) => !x)) continue;
      if (!(k in merged)) merged[k] = v;
    }
  };
  add(application as unknown as Record<string, unknown>, (k) => RENDERED_FIELDS.has(k));
  add(application.extras as unknown as Record<string, unknown>, (k) => SKIP_EXTRA.has(k) || RENDERED_FIELDS.has(k));
  add({ insurance_provider: application.credential?.insurance_provider }, () => false);

  const groups = new Map<number, [string, unknown][]>();
  for (const entry of Object.entries(merged)) {
    const g = FIELD_GROUP[entry[0]] ?? 9;
    groups.set(g, [...(groups.get(g) ?? []), entry]);
  }
  if (groups.size === 0) return null;

  return (
    <div className="rounded-lg border border-border">
      <h4 className="text-sm font-semibold text-foreground px-4 py-3 border-b border-border">
        {t('therapistApplications.allSubmittedAnswers')}
      </h4>
      {[...groups.keys()].sort((a, b) => a - b).map((g) => (
        <div key={g} className="px-4 py-3 border-b border-border last:border-b-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            {g < 9 ? `${g}. ` : ''}{GROUP_TITLES[g]}
          </p>
          <dl className="grid sm:grid-cols-[minmax(160px,220px)_1fr] gap-x-4 gap-y-2 text-sm">
            {groups.get(g)!.map(([key, value]) => (
              <div key={key} className="contents">
                <dt className="text-muted-foreground">{humanLabel(key)}</dt>
                <dd className="text-foreground whitespace-pre-wrap break-words">{formatValue(value, t)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

function ApplicationDetails({ application, t }: { application: Application; t: (key: string) => string }) {
  const [isOpen, setIsOpen] = useState(false);

  const hasDetails =
    application.full_name ||
    application.license_type ||
    application.bio ||
    application.extras ||
    application.credential ||
    application.headshot_url ||
    application.government_id_url ||
    (application.attachment_urls && application.attachment_urls.length > 0);


  if (!hasDetails) {
    return (
      <p className="text-xs text-muted-foreground italic">
        {t('therapistApplications.noDetailedInfo')}
      </p>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="p-0 h-auto text-primary hover:text-primary/80">
          {isOpen ? (
            <>
              {t('therapistApplications.hideDetails')} <ChevronUp className="ml-1 h-3 w-3" />
            </>
          ) : (
            <>
              {t('therapistApplications.viewDetails')} <ChevronDown className="ml-1 h-3 w-3" />
            </>
          )}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-4 space-y-4">
        {/* Personal Info */}
        <div className="bg-muted/50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <User className="h-4 w-4" />
            {t('therapistApplications.personalInformation')}
          </h4>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {application.full_name && (
              <div>
                <span className="text-muted-foreground">{t('therapistApplications.fullNameLabel')}</span>
                <span className="ml-2 text-foreground font-medium">{application.full_name}</span>
              </div>
            )}
            {application.professional_title && (
              <div>
                <span className="text-muted-foreground">{t('therapistApplications.titleLabel')}</span>
                <span className="ml-2 text-foreground">{application.professional_title}</span>
              </div>
            )}
            {application.phone && (
              <div className="flex items-center gap-1">
                <Phone className="h-3 w-3 text-muted-foreground" />
                <span className="text-foreground">{application.phone}</span>
              </div>
            )}
            {application.website && (
              <div className="flex items-center gap-1">
                <Globe className="h-3 w-3 text-muted-foreground" />
                <a 
                  href={application.website} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline truncate"
                >
                  {application.website}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* License Info */}
        {(application.license_type || application.license_number) && (
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <FileText className="h-4 w-4" />
              {t('therapistApplications.professionalLicense')}
            </h4>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {application.license_type && (
                <div className="sm:col-span-2">
                  <span className="text-muted-foreground">{t('therapistApplications.licenseTypeLabel')}</span>
                  <span className="ml-2 text-foreground">{application.license_type}</span>
                </div>
              )}
              {application.license_number && (
                <div>
                  <span className="text-muted-foreground">{t('therapistApplications.licenseNumberLabel')}</span>
                  <span className="ml-2 text-foreground font-mono">{application.license_number}</span>
                </div>
              )}
              {application.license_state && (
                <div>
                  <span className="text-muted-foreground">{t('therapistApplications.stateLabel')}</span>
                  <span className="ml-2 text-foreground">{application.license_state}</span>
                </div>
              )}
              {application.license_expiry && (
                <div>
                  <span className="text-muted-foreground">{t('therapistApplications.expiresLabel')}</span>
                  <span className="ml-2 text-foreground">
                    {format(new Date(application.license_expiry), 'MMM d, yyyy')}
                  </span>
                </div>
              )}
              {application.years_experience !== null && (
                <div>
                  <span className="text-muted-foreground">{t('therapistApplications.experienceLabel')}</span>
                  <span className="ml-2 text-foreground">{application.years_experience} {t('therapistApplications.yearsSuffix')}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Education */}
        {(application.degree || application.institution) && (
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              {t('therapistApplications.education')}
            </h4>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {application.degree && (
                <div className="sm:col-span-2">
                  <span className="text-muted-foreground">{t('therapistApplications.degreeLabel')}</span>
                  <span className="ml-2 text-foreground">{application.degree}</span>
                </div>
              )}
              {application.institution && (
                <div>
                  <span className="text-muted-foreground">{t('therapistApplications.institutionLabel')}</span>
                  <span className="ml-2 text-foreground">{application.institution}</span>
                </div>
              )}
              {application.graduation_year && (
                <div>
                  <span className="text-muted-foreground">{t('therapistApplications.yearLabel')}</span>
                  <span className="ml-2 text-foreground">{application.graduation_year}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Specialties */}
        {application.specialties && application.specialties.length > 0 && (
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Award className="h-4 w-4" />
              {t('therapistApplications.specialties')}
            </h4>
            <div className="flex flex-wrap gap-2">
              {application.specialties.map((specialty) => (
                <Badge key={specialty} variant="secondary" className="text-xs">
                  {specialty}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Bio & Rate */}
        {(application.bio || application.hourly_rate) && (
          <div className="bg-muted/50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-foreground mb-3">{t('therapistApplications.profileSection')}</h4>
            {application.bio && (
              <p className="text-sm text-foreground mb-3">{application.bio}</p>
            )}
            {application.hourly_rate && (
              <div className="text-sm">
                <span className="text-muted-foreground">{t('therapistApplications.hourlyRateLabel')}</span>
                <span className="ml-2 text-foreground font-medium">
                  {application.currency ? (CURRENCY_SYMBOLS[application.currency] ?? application.currency) : '$'}{application.hourly_rate}
                </span>
              </div>
            )}
          </div>
        )}

        <ApplicationFullDetail
          extras={application.extras}
          credential={application.credential}
          headshotUrl={application.headshot_url}
          governmentIdUrl={application.government_id_url}
          attachmentUrls={application.attachment_urls}
        />

        <AllSubmittedAnswers application={application} t={t} />
        {application.extras && <AllSubmittedAnswers application={application.extras as unknown as Application} t={t} />}

      </CollapsibleContent>
    </Collapsible>

  );
}

export function TherapistApplicationsTab() {
  const { t } = useTranslation('admin');
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchApplications = async () => {
    setLoading(true);
    try {
      // Log admin access to sensitive therapist PII for audit compliance
      await supabase.from('audit_logs').insert({
        table_name: 'therapist_applications',
        operation: 'ADMIN_LIST_VIEW',
        user_id: user?.id,
        details: { access_type: 'admin_applications_review', timestamp: new Date().toISOString() },
      });

      const { data: apps, error } = await supabase
        .from('therapist_applications')
        .select('*')
        .order('submitted_at', { ascending: false });

      if (error) throw error;

      // Fetch profiles for each application
      if (apps && apps.length > 0) {
        const userIds = apps.map(a => a.user_id);
        const EXTRA_COLS = [
          'licensing_body', 'license_number', 'years_licensed', 'accreditation_body', 'accreditation_number',
          'public_qualifications', 'therapist_modalities', 'therapist_how_i_work', 'therapist_fees_note',
          'public_fee_amount', 'public_fee_currency', 'public_sliding_scale', 'public_availability',
          'availability_summary', 'typical_availability', 'evening_weekend_availability',
          'public_session_format', 'public_languages', 'therapist_bio', 'public_bio',
          'public_years_experience', 'public_focus_areas', 'public_photo_url', 'public_region',
          'public_display_name', 'public_modality', 'practice_modality', 'education_details',
          'professional_memberships', 'between_session_model', 'review_cadence',
          'current_client_count', 'between_session_challenges', 'referral_source',
          'session_length_minutes', 'lgbtq_affirming', 'faith_based', 'free_consultation',
          'discoverable_show_accreditation', 'social_links', 'public_accepting_clients',
          'cancellation_policy', 'welcome_message', 'first_session_expectations', 'treatment_philosophy',
          'cultural_expertise', 'profile_banner_url', 'practice_website', 'accessibility_info',
          'professional_title', 'avg_response_time', 'public_pronouns', 'intro_video_url',
          'insurance_accepted', 'additional_certifications', 'office_address',
        ].join(', ');

        const [{ data: profiles }, { data: credentials }] = await Promise.all([
          supabase.from('profiles').select(`id, email, nickname, ${EXTRA_COLS}`).in('id', userIds),
          supabase
            .from('therapist_credentials')
            .select('therapist_user_id, status, reviewed_at, submitted_at, document_urls, additional_certifications, insurance_provider')
            .in('therapist_user_id', userIds),
        ]);

        const profileMap = new Map((profiles as any[])?.map((p: any) => [p.id, p]) || []);
        const credentialMap = new Map(
          (credentials as any[])?.map((c: any) => [c.therapist_user_id, c as ApplicantCredential]) || [],
        );

        const enrichedApps = apps.map(app => {
          const p: any = profileMap.get(app.user_id);
          return {
            ...app,
            profile: p ? { email: p.email, nickname: p.nickname } : undefined,
            extras: (p ?? null) as ApplicantProfileExtras | null,
            credential: credentialMap.get(app.user_id) ?? null,
          };
        });

        setApplications(enrichedApps as Application[]);

      } else {
        setApplications([]);
      }
    } catch (error: any) {
      toast({
        title: t('therapistApplications.error'),
        description: error.message || t('therapistApplications.toastFetchFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleApprove = async (application: Application) => {
    setProcessingId(application.id);
    try {
      // Add therapist role and make the profile discoverable BEFORE marking
      // the application itself 'approved' — the Approve button only renders
      // for status === 'pending' (see render below), so if either of these
      // two writes fails, leaving the application 'pending' is what keeps
      // the admin able to just click Approve again rather than being left
      // with an "approved" application and no way to retry the part that
      // actually failed. Both writes are safe to repeat: admin_set_user_role
      // deletes-then-inserts, and the profile update is a plain overwrite.

      // Uses the admin_set_user_role RPC (delete then insert) rather than an
      // upsert, since the default conflict target is the row's own id
      // (always unique) and would never match the existing 'user' role row
      // from signup - every approval would add a second user_roles row
      // instead of replacing it, which then makes fetchProfile's own role
      // lookup ambiguous and unreliable.
      const { error: roleError } = await supabase.rpc('admin_set_user_role', {
        p_user_id: application.user_id,
        p_role: 'therapist',
      });

      if (roleError) throw roleError;

      // Update profile with application data + turn on discoverability by default
      // so approved therapists appear in Find a Therapist immediately. This
      // write is what actually makes the therapist visible — if it fails,
      // it must not be swallowed like a fire-and-forget call.
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          therapist_bio: application.bio,
          therapist_specialties: application.specialties,
          therapist_hourly_rate: application.hourly_rate,
          therapist_currency: application.currency ?? 'GBP',
          discoverable: true,
          discoverable_status: 'approved',
          discoverable_rejection_reason: null,
        } as any)
        .eq('id', application.user_id);

      if (profileError) throw profileError;

      // Only now mark the application itself approved — both writes above
      // that actually matter for the therapist's visibility have already
      // succeeded.
      const { error: updateError } = await supabase
        .from('therapist_applications')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
        })
        .eq('id', application.id);

      if (updateError) throw updateError;

      // Send congratulations email (fire-and-forget — don't block on email errors)
      try {
        const { data: { session } } = await supabase.auth.getSession();
        await supabase.functions.invoke('send-credential-notification', {
          body: { type: 'credential_approved', therapistId: application.user_id },
          headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
        });
      } catch (_emailErr) {
        // Email failure should not block the approval success
      }

      toast({
        title: t('therapistApplications.toastApprovedTitle'),
        description: t('therapistApplications.toastApprovedDescription'),
      });

      await fetchApplications();
    } catch (error: any) {
      toast({
        title: t('therapistApplications.error'),
        description: error.message || t('therapistApplications.toastApproveFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const openRejectDialog = (application: Application) => {
    setSelectedApplication(application);
    setRejectionReason('');
    setRejectDialogOpen(true);
  };

  const handleReject = async () => {
    if (!selectedApplication) return;
    
    setProcessingId(selectedApplication.id);
    try {
      const { error } = await supabase
        .from('therapist_applications')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
          rejection_reason: rejectionReason || null,
        })
        .eq('id', selectedApplication.id);

      if (error) throw error;

      // Send rejection email (fire-and-forget)
      try {
        const { data: { session } } = await supabase.auth.getSession();
        await supabase.functions.invoke('send-credential-notification', {
          body: {
            type: 'credential_rejected',
            therapistId: selectedApplication.user_id,
            rejectionReason: rejectionReason || undefined,
          },
          headers: session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {},
        });
      } catch (_emailErr) {
        // Email failure should not block the rejection
      }

      toast({
        title: t('therapistApplications.toastRejectedTitle'),
        description: t('therapistApplications.toastRejectedDescription'),
      });

      setRejectDialogOpen(false);
      await fetchApplications();
    } catch (error: any) {
      toast({
        title: t('therapistApplications.error'),
        description: error.message || t('therapistApplications.toastRejectFailedDescription'),
        variant: 'destructive',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const pendingCount = applications.filter(a => a.status === 'pending').length;
  const approvedCount = applications.filter(a => a.status === 'approved').length;
  const rejectedCount = applications.filter(a => a.status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20">
          <CardContent className="pt-4 text-center">
            <Clock className="h-6 w-6 mx-auto text-amber-500 mb-2" />
            <div className="text-2xl font-bold text-foreground">{pendingCount}</div>
            <div className="text-sm text-muted-foreground">{t('therapistApplications.pending')}</div>
          </CardContent>
        </Card>
        <Card className="border-green-500/30 bg-green-50/50 dark:bg-green-950/20">
          <CardContent className="pt-4 text-center">
            <CheckCircle2 className="h-6 w-6 mx-auto text-green-500 mb-2" />
            <div className="text-2xl font-bold text-foreground">{approvedCount}</div>
            <div className="text-sm text-muted-foreground">{t('therapistApplications.approved')}</div>
          </CardContent>
        </Card>
        <Card className="border-red-500/30 bg-red-50/50 dark:bg-red-950/20">
          <CardContent className="pt-4 text-center">
            <XCircle className="h-6 w-6 mx-auto text-red-500 mb-2" />
            <div className="text-2xl font-bold text-foreground">{rejectedCount}</div>
            <div className="text-sm text-muted-foreground">{t('therapistApplications.rejected')}</div>
          </CardContent>
        </Card>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={fetchApplications} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {t('therapistApplications.refresh')}
        </Button>
      </div>

      {/* Applications List */}
      <Card>
        <CardHeader>
          <CardTitle>{t('therapistApplications.cardTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : applications.length === 0 ? (
            <EmptyState title={t('therapistApplications.noApplicationsYet')} compact />
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div
                  key={application.id}
                  className="p-4 border border-border rounded-lg overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-foreground truncate">
                          {application.full_name || application.profile?.nickname || t('therapistApplications.noName')}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground min-w-0">
                          <Mail className="h-3 w-3 shrink-0" />
                          <span className="truncate">{application.profile?.email || t('therapistApplications.unknownEmail')}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {t('therapistApplications.appliedLabel', { date: format(new Date(application.submitted_at), 'MMM d, yyyy HH:mm') })}
                        </div>
                        {application.status !== 'pending' && application.reviewed_at && (
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {t('therapistApplications.reviewedOnLabel')}: {format(new Date(application.reviewed_at), 'MMM d, yyyy HH:mm')}
                            {application.status === 'rejected' && application.rejection_reason && (
                              <span> · {t('therapistApplications.rejectionReasonInlineLabel')}: {application.rejection_reason}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap sm:justify-end shrink-0">
                      <Badge
                        variant={
                          application.status === 'pending' ? 'secondary' :
                          application.status === 'approved' ? 'default' : 'destructive'
                        }
                        className="shrink-0"
                      >
                        {t(`therapistApplications.${application.status}`)}
                      </Badge>

                      {application.status === 'pending' && (
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            size="sm"
                            variant="default"
                            className="bg-primary hover:bg-primary/90"
                            onClick={() => handleApprove(application)}
                            disabled={processingId === application.id || missingRequired(checksFor(application)).length > 0}
                            title={missingRequired(checksFor(application)).length > 0 ? 'Required items are missing' : undefined}
                          >
                            {processingId === application.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                {t('therapistApplications.approve')}
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive border-destructive/40 hover:bg-destructive/10"
                            onClick={() => openRejectDialog(application)}
                            disabled={processingId === application.id}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            {t('therapistApplications.reject')}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {application.status === 'pending' && (
                    <div className="mt-3"><ApplicationReviewPanel checks={checksFor(application)} /></div>
                  )}
                  {/* Application Details */}
                  <ApplicationDetails application={application} t={t} />
                </div>
              ))}
            </div>

          )}
        </CardContent>
      </Card>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('therapistApplications.rejectDialogTitle')}</DialogTitle>
            <DialogDescription>
              {t('therapistApplications.rejectDialogDescription')}
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder={t('therapistApplications.rejectReasonPlaceholder')}
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              {t('therapistApplications.cancel')}
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={processingId !== null}>
              {processingId !== null ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t('therapistApplications.rejectApplicationBtn')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
