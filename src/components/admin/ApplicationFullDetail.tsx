import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { format } from '@/lib/dateFormat';
import { BadgeCheck, CalendarClock, FileDown, PoundSterling, IdCard } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { CURRENCY_SYMBOLS } from '@/lib/currencyUtils';
import { useTranslation } from 'react-i18next';

export interface ApplicantProfileExtras {
  licensing_body: string | null;
  license_number: string | null;
  years_licensed: number | null;
  accreditation_body: string | null;
  accreditation_number: string | null;
  public_qualifications: string[] | null;
  therapist_modalities: string[] | null;
  therapist_how_i_work: string | null;
  therapist_fees_note: string | null;
  public_fee_amount: number | null;
  public_fee_currency: string | null;
  public_sliding_scale: boolean | null;
  public_availability: string | null;
  availability_summary: string | null;
  typical_availability: string | null;
  evening_weekend_availability: boolean | null;
  public_session_format: string | null;
  public_languages: string[] | null;
  therapist_bio: string | null;
  public_bio: string | null;
}

export interface ApplicantCredential {
  status: string | null;
  reviewed_at: string | null;
  submitted_at: string | null;
  document_urls: string[] | null;
  additional_certifications: string[] | null;
  insurance_provider: string | null;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) return null;
  return (
    <div className="text-sm">
      <span className="text-muted-foreground">{label}:</span>
      <span className="ml-2 text-foreground">{value}</span>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-muted/50 rounded-lg p-4">
      <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
        {icon}
        {title}
      </h4>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function DocumentLinks({ paths, bucket = 'therapist-credentials' }: { paths: string[]; bucket?: string }) {
  const { t } = useTranslation('admin');
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next: Record<string, string> = {};
      for (const p of paths) {
        const { data } = await supabase.storage.from(bucket).createSignedUrl(p, 3600);
        if (data?.signedUrl) next[p] = data.signedUrl;
      }
      if (!cancelled) {
        setUrls(next);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [paths, bucket]);

  if (loading) {
    return (
      <p className="text-xs text-muted-foreground flex items-center gap-2">
        <BrandLoader className="h-3 w-3 animate-spin" /> {t('applicationFullDetail.preparingLinks')}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {paths.map((p, i) => (
        <a
          key={p}
          href={urls[p]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline inline-flex items-center gap-1.5"
        >
          <FileDown className="h-3.5 w-3.5" />
          {p.split('/').pop() || t('applicationFullDetail.documentFallback', { index: i + 1 })}
        </a>
      ))}
    </div>
  );
}

/**
 * Everything an admin needs to see before approving a therapist:
 * registration body and number, qualifications, modalities, fees,
 * availability, bio and the uploaded credential documents.
 */
export function ApplicationFullDetail({
  extras,
  credential,
  headshotUrl,
  governmentIdUrl,
  attachmentUrls,
}: {
  extras?: ApplicantProfileExtras | null;
  credential?: ApplicantCredential | null;
  headshotUrl?: string | null;
  governmentIdUrl?: string | null;
  attachmentUrls?: string[] | null;
}) {
  const { t } = useTranslation('admin');

  if (!extras && !credential && !headshotUrl && !governmentIdUrl && !(attachmentUrls && attachmentUrls.length)) return null;

  const fee =
    extras?.public_fee_amount != null
      ? `${CURRENCY_SYMBOLS[extras.public_fee_currency || 'GBP'] ?? ''}${extras.public_fee_amount}${extras.public_sliding_scale ? t('applicationFullDetail.slidingScale') : ''}`
      : null;

  const availability =
    extras?.public_availability || extras?.availability_summary || extras?.typical_availability || null;

  return (
    <div className="space-y-4">
      {extras && (
        <Section title={t('applicationFullDetail.registrationSection')} icon={<BadgeCheck className="h-4 w-4" />}>
          <Row label={t('applicationFullDetail.registrationBody')} value={extras.licensing_body} />
          <Row label={t('applicationFullDetail.registrationNumber')} value={extras.license_number} />
          <Row label={t('applicationFullDetail.yearsRegistered')} value={extras.years_licensed} />
          <Row label={t('applicationFullDetail.accreditationBody')} value={extras.accreditation_body} />
          <Row label={t('applicationFullDetail.accreditationNumber')} value={extras.accreditation_number} />
          {extras.public_qualifications && extras.public_qualifications.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {extras.public_qualifications.map((q) => (
                <Badge key={q} variant="outline" className="text-xs">
                  {q}
                </Badge>
              ))}
            </div>
          )}
        </Section>
      )}

      {extras && (extras.therapist_modalities?.length || extras.therapist_how_i_work || extras.public_bio || extras.therapist_bio) && (
        <Section title={t('applicationFullDetail.howTheyWorkSection')} icon={<TheralinkMark className="h-4 w-4" />}>
          {extras.therapist_modalities && extras.therapist_modalities.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {extras.therapist_modalities.map((m) => (
                <Badge key={m} variant="secondary" className="text-xs">
                  {m}
                </Badge>
              ))}
            </div>
          )}
          {extras.therapist_how_i_work && (
            <p className="text-sm text-foreground whitespace-pre-wrap">{extras.therapist_how_i_work}</p>
          )}
          {(extras.public_bio || extras.therapist_bio) && (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {extras.public_bio || extras.therapist_bio}
            </p>
          )}
          <Row label={t('applicationFullDetail.languages')} value={extras.public_languages?.join(', ')} />
        </Section>
      )}

      {extras && (fee || extras.therapist_fees_note) && (
        <Section title={t('applicationFullDetail.feesSection')} icon={<PoundSterling className="h-4 w-4" />}>
          <Row label={t('applicationFullDetail.sessionFee')} value={fee} />
          {extras.therapist_fees_note && (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{extras.therapist_fees_note}</p>
          )}
        </Section>
      )}

      {extras && (availability || extras.public_session_format || extras.evening_weekend_availability) && (
        <Section title={t('applicationFullDetail.availabilitySection')} icon={<CalendarClock className="h-4 w-4" />}>
          <Row label={t('applicationFullDetail.typicalAvailability')} value={availability} />
          <Row label={t('applicationFullDetail.sessionFormat')} value={extras.public_session_format?.replace('_', ' ')} />
          {extras.evening_weekend_availability && (
            <Row label={t('applicationFullDetail.eveningsWeekends')} value={t('applicationFullDetail.yes')} />
          )}
        </Section>
      )}

      {(headshotUrl || governmentIdUrl || (attachmentUrls && attachmentUrls.length > 0)) && (
        <Section title={t('applicationFullDetail.identitySection')} icon={<IdCard className="h-4 w-4" />}>
          {headshotUrl && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{t('applicationFullDetail.headshotLabel')}:</span>
              <img
                src={headshotUrl}
                alt={t('applicationFullDetail.headshotLabel')}
                className="w-12 h-12 rounded-full object-cover border border-border"
              />
            </div>
          )}
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t('applicationFullDetail.governmentIdLabel')}</p>
            {governmentIdUrl ? (
              <DocumentLinks paths={[governmentIdUrl]} bucket="therapist-credentials" />
            ) : (
              <p className="text-xs text-muted-foreground italic">{t('applicationFullDetail.noGovernmentId')}</p>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{t('applicationFullDetail.attachmentsLabel')}</p>
            {attachmentUrls && attachmentUrls.length > 0 ? (
              <DocumentLinks paths={attachmentUrls} bucket="therapist-documents" />
            ) : (
              <p className="text-xs text-muted-foreground italic">{t('applicationFullDetail.noAttachments')}</p>
            )}
          </div>
        </Section>
      )}

      {credential && (
        <Section title={t('applicationFullDetail.credentialDocumentsSection')} icon={<FileDown className="h-4 w-4" />}>
          <Row label={t('applicationFullDetail.verificationStatus')} value={credential.status} />
          <Row
            label={t('applicationFullDetail.submitted')}
            value={credential.submitted_at ? format(new Date(credential.submitted_at), 'MMM d, yyyy') : null}
          />
          <Row label={t('applicationFullDetail.insurance')} value={credential.insurance_provider} />
          <Row label={t('applicationFullDetail.certifications')} value={credential.additional_certifications?.join(', ')} />
          {credential.document_urls && credential.document_urls.length > 0 ? (
            <DocumentLinks paths={credential.document_urls} />
          ) : (
            <p className="text-xs text-muted-foreground italic">{t('applicationFullDetail.noDocuments')}</p>
          )}
        </Section>
      )}
    </div>
  );
}
