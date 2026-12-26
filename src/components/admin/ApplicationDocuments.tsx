import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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

export interface ApplicationFile { path: string; bucket: string; name: string }

/** Private files, opened through links that stop working after an hour. */
export function ApplicationDocuments({ files }: { files: ApplicationFile[] }) {
  const { t } = useTranslation('admin');
  const [urls, setUrls] = useState<Record<string, string> | null>(null);
  const wanted = files.map((f) => `${f.bucket}|${f.path}`).join('\n');

  useEffect(() => {
    let live = true;
    void Promise.all(wanted.split('\n').filter(Boolean).map(async (key) => {
      const at = key.indexOf('|');
      const { data } = await supabase.storage.from(key.slice(0, at)).createSignedUrl(key.slice(at + 1), 3600);
      return [key, data?.signedUrl ?? ''] as const;
    })).then((found) => { if (live) setUrls(Object.fromEntries(found)); }, () => { if (live) setUrls({}); });
    return () => { live = false; };
  }, [wanted]);

  return (
    <ul className="divide-y divide-border/60 overflow-hidden rounded-[22px] border border-card-border bg-card">
      {files.map((f) => {
        const url = urls?.[`${f.bucket}|${f.path}`];
        const box = 'flex min-h-[60px] items-center gap-4 px-5 py-3';
        const file = f.path.split('/').pop();
        const inside = (note?: string) => (
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-semibold text-foreground">{f.name}</span>
            <span className="block truncate text-[14px] text-muted-foreground">{note ?? file}</span>
          </span>
        );
        return (
          <li key={`${f.bucket}|${f.path}`}>
            {url
              ? <a href={url} target="_blank" rel="noopener noreferrer" className={`${box} hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`}>{inside()}<ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /></a>
              : <div className={box}>{inside(urls ? t('credentialReview.accessUnavailable') : t('applicationFullDetail.preparingLinks'))}</div>}
          </li>
        );
      })}
    </ul>
  );
}
