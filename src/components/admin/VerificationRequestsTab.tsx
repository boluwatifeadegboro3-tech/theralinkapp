import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useAdminCredentials } from '@/hooks/useTherapistCredentials';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { AdminList, AdminRow } from './AdminList';
import { CredentialReviewModal } from './CredentialReviewModal';
import { PersonInitial } from './PeopleTab';

/** Licences sent in for checking: the ones waiting, then the rest folded away. */
export function VerificationRequestsTab({ onChanged }: { onChanged?: () => void }) {
  const { t } = useTranslation('admin');
  const say = useSay();
  const { credentials, loading, failed, approveCredential, rejectCredential, refreshCredentials, getSignedDocumentUrl } = useAdminCredentials();
  const [openId, setOpenId] = useState<string | null>(null);
  const selected = credentials.find((c) => c.id === openId);
  const waiting = credentials.filter((c) => c.status === 'pending').reverse();
  const checked = credentials.filter((c) => c.status === 'approved' || c.status === 'rejected');

  const row = (c: (typeof credentials)[number]) => {
    const name = c.therapist?.nickname || c.therapist?.email || t('verificationRequestsTab.unknown');
    return (
      <AdminRow
        key={c.id}
        lead={<PersonInitial profile={{ nickname: name, email: '' }} />}
        title={name}
        sub={[c.license_type, c.license_number, c.submitted_at && formatDistanceToNow(new Date(c.submitted_at), { addSuffix: true })].filter(Boolean).join(' · ')}
        value={c.status === 'pending' ? say('Check') : c.status === 'approved' ? t('credentialReview.statusApproved') : t('credentialReview.statusRejected')}
        onClick={() => setOpenId(c.id)}
      />
    );
  };

  if (failed) return <LoadFailed onRetry={() => void refreshCredentials()} />;
  if (loading && credentials.length === 0) {
    return <div role="status" aria-label={t('verificationRequestsTab.loading')}><Skeleton className="h-[76px] w-full rounded-[22px]" /></div>;
  }

  return (
    <div className="space-y-6">
      {waiting.length > 0
        ? <AdminList>{waiting.map(row)}</AdminList>
        : <p className="py-8 text-center text-[16px] text-muted-foreground">{say('Nobody is waiting.')}</p>}
      {checked.length > 0 && (
        <details className="group">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-full text-[16px] font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground [&::-webkit-details-marker]:hidden">
            {say('Decided')}
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="pt-3"><AdminList>{checked.map(row)}</AdminList></div>
        </details>
      )}
      {selected && (
        <CredentialReviewModal
          credential={selected}
          onClose={() => setOpenId(null)}
          onApprove={approveCredential}
          onReject={rejectCredential}
          onRefresh={() => { void refreshCredentials(); onChanged?.(); }}
          getSignedDocumentUrl={getSignedDocumentUrl}
        />
      )}
    </div>
  );
}
