import { useState } from 'react';
import { Search, Filter, Clock, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAdminCredentials, TherapistCredential } from '@/hooks/useTherapistCredentials';
import { CredentialReviewModal } from './CredentialReviewModal';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

export function VerificationRequestsTab() {
  const { t } = useTranslation('admin');
  const { credentials, loading, approveCredential, rejectCredential, refreshCredentials, getSignedDocumentUrl } = useAdminCredentials();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCredential, setSelectedCredential] = useState<(TherapistCredential & { therapist?: { nickname: string | null; email: string } }) | null>(null);

  const filteredCredentials = credentials.filter(cred => {
    const matchesStatus = statusFilter === 'all' || cred.status === statusFilter;
    const matchesSearch = 
      cred.therapist?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cred.therapist?.nickname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cred.license_number.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusCounts = () => {
    return {
      all: credentials.length,
      pending: credentials.filter(c => c.status === 'pending').length,
      approved: credentials.filter(c => c.status === 'approved').length,
      rejected: credentials.filter(c => c.status === 'rejected').length,
    };
  };

  const counts = getStatusCounts();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30"><Clock className="h-3 w-3 mr-1" />{t('credentialReview.statusPending')}</Badge>;
      case 'approved':
        return <Badge variant="default" className="bg-success text-success-foreground"><CheckCircle2 className="h-3 w-3 mr-1" />{t('credentialReview.statusApproved')}</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />{t('credentialReview.statusRejected')}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <div className="animate-pulse text-muted-foreground">{t('verificationRequestsTab.loading')}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('verificationRequestsTab.title')}</CardTitle>
          <CardDescription>
            {t('verificationRequestsTab.description')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('verificationRequestsTab.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('all')}
              >
                {t('verificationRequestsTab.allCount', { count: counts.all })}
              </Button>
              <Button
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('pending')}
                className={statusFilter === 'pending' ? 'bg-warning hover:bg-warning/90' : ''}
              >
                {t('verificationRequestsTab.pendingCount', { count: counts.pending })}
              </Button>
              <Button
                variant={statusFilter === 'approved' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('approved')}
                className={statusFilter === 'approved' ? 'bg-success hover:bg-success/90' : ''}
              >
                {t('verificationRequestsTab.approvedCount', { count: counts.approved })}
              </Button>
              <Button
                variant={statusFilter === 'rejected' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStatusFilter('rejected')}
                className={statusFilter === 'rejected' ? 'bg-destructive hover:bg-destructive/90' : ''}
              >
                {t('verificationRequestsTab.rejectedCount', { count: counts.rejected })}
              </Button>
            </div>
          </div>

          {/* Results */}
          <p className="text-sm text-muted-foreground">
            {t('verificationRequestsTab.showingCount', { count: filteredCredentials.length })}
          </p>

          {/* Request List */}
          <div className="space-y-3">
            {filteredCredentials.map((cred) => (
              <div
                key={cred.id}
                className="p-4 border border-border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-medium">
                        {cred.therapist?.nickname || cred.therapist?.email || t('verificationRequestsTab.unknown')}
                      </span>
                      {getStatusBadge(cred.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{cred.therapist?.email}</p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm">
                      <span><strong>{t('verificationRequestsTab.licenseLabel')}</strong> {cred.license_type}</span>
                      <span><strong>{t('verificationRequestsTab.numberLabel')}</strong> {cred.license_number}</span>
                      <span><strong>{t('verificationRequestsTab.stateLabel')}</strong> {cred.license_state}</span>
                    </div>
                    {cred.submitted_at && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {t('credentialReview.submitted')} {format(new Date(cred.submitted_at), 'MMM d, yyyy h:mm a')}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedCredential(cred)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    {t('verificationRequestsTab.reviewBtn')}
                  </Button>
                </div>
              </div>
            ))}

            {filteredCredentials.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                {t('verificationRequestsTab.noRequestsFound')}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Review Modal */}
      {selectedCredential && (
        <CredentialReviewModal
          credential={selectedCredential}
          onClose={() => setSelectedCredential(null)}
          onApprove={approveCredential}
          onReject={rejectCredential}
          onRefresh={refreshCredentials}
          getSignedDocumentUrl={getSignedDocumentUrl}
        />
      )}
    </div>
  );
}
