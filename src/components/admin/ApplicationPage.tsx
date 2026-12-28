import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronDown } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usePartName } from '@/hooks/useApplicationAsk';
import { useSay } from '@/i18n/plain';
import { APPLICATION_PARTS, missingParts, reviewApplication, type ApplicationPart, type ReviewInput } from '@/lib/applicationReview';
import { formatFee } from './applicationFee';
import { AdminList, AdminRow, adminLabel } from './AdminList';
import { AllSubmittedAnswers, type Application } from './applicationAnswers';
import { ApplicationDocuments, type ApplicationFile } from './ApplicationDocuments';
import { ApplicationReviewPanel } from './ApplicationReviewPanel';
import { PersonInitial } from './PeopleTab';

export function applicationChecks(a: Application) {
  return reviewApplication(a as unknown as ReviewInput, (a.extras ?? {}) as unknown as ReviewInput);
}

interface ApplicationPageProps {
  application: Application;
  name: string;
  /** "1 of 3" among those waiting. */
  place?: string;
  /** Parts already asked for. */
  asked: string[];
  busy: boolean;
  onAsk: (keys: string[]) => Promise<void>;
  onApprove: () => Promise<void>;
  onReject: (reason: string) => Promise<void>;
}

function Fold({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-[22px] border border-card-border bg-card">
      <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 rounded-[22px] px-5 py-3 text-[16px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-border/60 px-5 py-5">{children}</div>
    </details>
  );
}

/** One application: what is missing, what was sent, then the decision. */
export function ApplicationPage({ application: a, name, place, asked, busy, onAsk, onApprove, onReject }: ApplicationPageProps) {
  const { t } = useTranslation(['admin', 'landing']);
  const say = useSay();
  const partName = usePartName();
  const [open, setOpen] = useState<'approve' | 'reject' | null>(null);
  const [reason, setReason] = useState('');
  const x = (a.extras ?? {}) as Record<string, any>;
  const photo: string | null = a.headshot_url || x.public_photo_url || null;
  const checks = applicationChecks(a);
  const missing = missingParts(checks);
  const waiting = a.status === 'pending';
  const notAsked = missing.filter((p) => !asked.includes(p.key));
  const years = a.years_experience ?? x.public_years_experience;
  const first = (...parts: unknown[]) => parts.filter(Boolean).join(' · ');

  const sent: Record<ApplicationPart['key'], string> = {
    name: first(a.full_name, a.professional_title || x.professional_title),
    registration: [a.license_type || x.accreditation_body, a.license_number || x.accreditation_number].filter(Boolean).join(' '),
    experience: years != null ? `${years} ${t('therapistApplications.yearsSuffix')}` : '',
    photo_id: '',
    photo: '',
    about: (a.specialties?.length ? a.specialties : x.public_focus_areas ?? []).slice(0, 3).join(', '),
    training: x.education_details || (a as any).education || '',
    between: '',
  };

  const files: ApplicationFile[] = [
    ...(a.government_id_url ? [{ path: a.government_id_url, bucket: 'therapist-credentials', name: say('Photo ID') }] : []),
    ...(a.credential?.document_urls ?? []).map((path) => ({ path, bucket: 'therapist-credentials', name: t('applicationFullDetail.credentialDocumentsSection') })),
    ...(a.attachment_urls ?? []).map((path) => ({ path, bucket: 'therapist-documents', name: t('applicationFullDetail.attachmentsLabel') })),
  ];

  const fee = formatFee(x.public_fee_amount ?? a.hourly_rate, x.public_fee_currency ?? a.currency);
  const bio = a.bio || x.public_bio || x.therapist_bio;
  const languages: string[] = x.public_languages ?? [];

  return (
    <article className="space-y-9">
      <header className="text-center">
        {place && <p className="mb-2 text-right text-[15px] text-muted-foreground">{place}</p>}
        <TherapistPhotoImg
          src={photo}
          alt=""
          className="mx-auto h-24 w-24 rounded-full object-cover"
          fallback={<span className="flex justify-center"><PersonInitial large profile={{ nickname: name, email: a.profile?.email ?? '' }} /></span>}
        />
        <h1 className="mt-4 break-words font-display text-[30px] font-normal leading-tight text-foreground">{name}</h1>
        <p className="mt-1 text-[16px] text-muted-foreground">{first(a.professional_title || x.professional_title, x.public_region)}</p>
        {a.profile?.email && <p className="mt-1 break-words text-[15px] text-muted-foreground">{a.profile.email}</p>}
      </header>

      {waiting && missing.length > 0 && (
        <div className="rounded-[22px] bg-warning/15 px-5 py-4">
          <p className="text-[16px] font-semibold text-foreground">{say('Missing: {{number}}', { number: missing.length })}</p>
          <p className="mt-1 text-[15px] text-foreground/80">{missing.map((p) => partName(p.key)).join(', ')}</p>
        </div>
      )}
      {!waiting && (
        <div className="rounded-[22px] border border-card-border bg-card px-5 py-4">
          <p className="text-[16px] font-semibold text-foreground">{t(`therapistApplications.${a.status}`)}</p>
          {a.rejection_reason && <p className="mt-1 whitespace-pre-wrap text-[15px] text-muted-foreground">{a.rejection_reason}</p>}
        </div>
      )}

      <section>
        <h2 className={adminLabel}>{say('What was sent')}</h2>
        <AdminList>
          {APPLICATION_PARTS.map((p) => {
            const gone = missing.some((m) => m.key === p.key);
            const wasAsked = asked.includes(p.key);
            return (
              <AdminRow
                key={p.key}
                title={partName(p.key)}
                sub={gone ? say('Not added') : sent[p.key] || undefined}
                value={!gone ? <><Check className="h-4 w-4" aria-hidden="true" /><span className="sr-only">{say('Added')}</span></>
                  : waiting ? (wasAsked ? say('Asked') : say('Ask')) : ''}
                onClick={gone && waiting && !wasAsked && !busy ? () => void onAsk([...asked, p.key]) : undefined}
              />
            );
          })}
        </AdminList>
      </section>

      {files.length > 0 && (
        <section>
          <h2 className={adminLabel}>{t('landing:trustCentre.docsTitle')}</h2>
          <ApplicationDocuments files={files} />
        </section>
      )}

      <section>
        <h2 className={adminLabel}>{say('Their profile')}</h2>
        <div className="space-y-3">
          <Fold title={say('Read what clients will see')}>
            <div className="space-y-4 text-[16px] leading-relaxed text-foreground">
              {bio && <p className="whitespace-pre-wrap">{bio}</p>}
              {x.therapist_how_i_work && <p className="whitespace-pre-wrap">{x.therapist_how_i_work}</p>}
              {languages.length > 0 && <p><span className="text-muted-foreground">{t('applicationFullDetail.languages')}</span><br />{languages.join(', ')}</p>}
              {fee && <p><span className="text-muted-foreground">{t('applicationFullDetail.sessionFee')}</span><br />{fee}</p>}
              {!bio && !x.therapist_how_i_work && <p className="text-muted-foreground">{say('Not added')}</p>}
            </div>
          </Fold>
          <Fold title={t('therapistApplications.allSubmittedAnswers')}><AllSubmittedAnswers application={a} /></Fold>
          {waiting && <ApplicationReviewPanel applicationId={a.id} checks={checks} />}
        </div>
      </section>

      {waiting && (
        <div className="space-y-3">
          {missing.length > 0 ? (
            <Button className="h-14 w-full rounded-full text-[16px]" disabled={busy || notAsked.length === 0} onClick={() => void onAsk(missing.map((p) => p.key))}>
              {notAsked.length === 0 ? say('Asked') : say('Ask for what is missing')}
            </Button>
          ) : (
            <Button className="h-14 w-full rounded-full text-[16px]" disabled={busy} onClick={() => setOpen('approve')}>{t('therapistApplications.approve')}</Button>
          )}
          <Button variant="outline" className="h-14 w-full rounded-full text-[16px] text-destructive hover:text-destructive" disabled={busy} onClick={() => { setReason(''); setOpen('reject'); }}>{say('Turn down')}</Button>
          {missing.length > 0 && <p className="pt-1 text-center text-[15px] text-muted-foreground">{say('Approve appears when everything is in.')}</p>}
        </div>
      )}

      <AlertDialog open={open !== null} onOpenChange={(o) => { if (!o && !busy) setOpen(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{open === 'approve' ? t('credentialReview.verifyRegisterTitle') : t('therapistApplications.rejectDialogTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {open === 'approve' ? t('credentialReview.verifyRegisterBody') : t('therapistApplications.rejectDialogDescription')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {open === 'approve' ? (
            <div className="space-y-2 text-[15px]">
              <p className="font-semibold text-foreground">{sent.registration}</p>
              <p><a className="text-forest underline underline-offset-4 dark:text-foreground" href="https://www.bacpregister.org.uk/public-register" target="_blank" rel="noopener noreferrer">{t('credentialReview.checkBacpRegister')}</a></p>
              <p><a className="text-forest underline underline-offset-4 dark:text-foreground" href="https://www.hcpc-uk.org/check-the-register/" target="_blank" rel="noopener noreferrer">{t('credentialReview.checkHcpcRegister')}</a></p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="turn-down-reason">{t('therapistApplications.rejectReasonPlaceholder')}</Label>
              <Textarea id="turn-down-reason" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} />
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('therapistApplications.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className={open === 'reject' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : undefined}
              onClick={(e) => { e.preventDefault(); void (open === 'approve' ? onApprove() : onReject(reason.trim())).then(() => setOpen(null)); }}
            >
              {open === 'approve' ? t('therapistApplications.approve') : say('Turn down')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}
