import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, FileText, ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { TherapistCredential } from '@/hooks/useTherapistCredentials';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';

interface CredentialReviewModalProps {
  credential: TherapistCredential & { therapist?: { nickname: string | null; email: string } };
  onClose: () => void;
  onApprove: (credentialId: string, reviewerId: string) => Promise<{ success: boolean }>;
  onReject: (credentialId: string, reviewerId: string, reason: string) => Promise<{ success: boolean }>;
  onRefresh: () => void;
  getSignedDocumentUrl: (filePath: string) => Promise<string | null>;
}

export function CredentialReviewModal({
  credential,
  onClose,
  onApprove,
  onReject,
  onRefresh,
  getSignedDocumentUrl,
}: CredentialReviewModalProps) {
  const { user } = useAuth();
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});
  const [loadingUrls, setLoadingUrls] = useState(false);
  const [registerChecked, setRegisterChecked] = useState(false);

  // Generate signed URLs for documents on mount
  useEffect(() => {
    const generateSignedUrls = async () => {
      if (!credential.document_urls?.length) return;
      
      setLoadingUrls(true);
      const urls: Record<string, string> = {};
      
      for (const filePath of credential.document_urls) {
        const signedUrl = await getSignedDocumentUrl(filePath);
        if (signedUrl) {
          urls[filePath] = signedUrl;
        }
      }
      
      setSignedUrls(urls);
      setLoadingUrls(false);
    };
    
    generateSignedUrls();
  }, [credential.document_urls, getSignedDocumentUrl]);

  const handleApprove = async () => {
    if (!user || !registerChecked) return;
    setProcessing(true);
    const result = await onApprove(credential.id, user.id);
    setProcessing(false);
    if (result.success) {
      onRefresh();
      onClose();
    }
  };

  const handleReject = async () => {
    if (!user || !rejectionReason.trim()) return;
    setProcessing(true);
    const result = await onReject(credential.id, user.id, rejectionReason.trim());
    setProcessing(false);
    if (result.success) {
      onRefresh();
      onClose();
    }
  };

  const isPending = credential.status === 'pending';

  const { t } = useTranslation('admin');

  const statusLabel = credential.status === 'approved'
    ? t('credentialReview.statusApproved')
    : credential.status === 'rejected'
      ? t('credentialReview.statusRejected')
      : t('credentialReview.statusPending');

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('credentialReview.dialogTitle')}</DialogTitle>
          <DialogDescription>
            {credential.therapist?.nickname || credential.therapist?.email}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{t('credentialReview.currentStatus')}</span>
            <Badge variant={
              credential.status === 'approved' ? 'default' :
              credential.status === 'rejected' ? 'destructive' :
              'outline'
            }>
              {statusLabel}
            </Badge>
          </div>

          <Separator />

          {/* Professional License */}
          <div>
            <h3 className="font-medium mb-3">{t('credentialReview.professionalLicense')}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted-foreground">{t('credentialReview.type')}</span>
                <p className="font-medium">{credential.license_type}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{t('credentialReview.number')}</span>
                <p className="font-medium">{credential.license_number}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{t('credentialReview.stateRegion')}</span>
                <p className="font-medium">{credential.license_state}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{t('credentialReview.expiry')}</span>
                <p className="font-medium">
                  {credential.license_expiry
                    ? format(new Date(credential.license_expiry), 'MMM d, yyyy')
                    : t('credentialReview.notProvided')}
                </p>
              </div>
            </div>
          </div>

          {isPending && (
            <div className="rounded-lg border border-border bg-secondary/30 p-3 space-y-3">
              <div className="flex items-start gap-2">
                <ShieldCheck className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-sm font-medium">{t('credentialReview.verifyRegisterTitle')}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('credentialReview.verifyRegisterBody')}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://www.bacpregister.org.uk/public-register"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  {t('credentialReview.checkBacpRegister')}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href="https://www.hcpc-uk.org/check-the-register/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  {t('credentialReview.checkHcpcRegister')}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-start gap-2 pt-1">
                <Checkbox
                  id="register-checked"
                  checked={registerChecked}
                  onCheckedChange={(checked) => setRegisterChecked(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="register-checked" className="text-sm font-normal leading-5 cursor-pointer">
                  {t('credentialReview.registerCheckedLabel')}
                </Label>
              </div>
            </div>
          )}

          <Separator />

          {/* Education */}
          <div>
            <h3 className="font-medium mb-3">{t('credentialReview.education')}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted-foreground">{t('credentialReview.degree')}</span>
                <p className="font-medium">{credential.degree || t('credentialReview.notProvided')}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{t('credentialReview.institution')}</span>
                <p className="font-medium">{credential.institution || t('credentialReview.notProvided')}</p>
              </div>
              <div>
                <span className="text-muted-foreground">{t('credentialReview.graduationYear')}</span>
                <p className="font-medium">{credential.graduation_year || t('credentialReview.notProvided')}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Insurance */}
          <div>
            <h3 className="font-medium mb-3">{t('credentialReview.malpracticeInsurance')}</h3>
            <p className="text-sm">
              {credential.insurance_provider || t('credentialReview.notProvided')}
            </p>
          </div>

          {/* Additional Certifications */}
          {credential.additional_certifications && credential.additional_certifications.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="font-medium mb-3">{t('credentialReview.additionalCertifications')}</h3>
                <div className="flex flex-wrap gap-2">
                  {credential.additional_certifications.map((cert, idx) => (
                    <Badge key={idx} variant="secondary">{cert}</Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Documents */}
          {credential.document_urls && credential.document_urls.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  {t('credentialReview.uploadedDocuments')}
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    {t('credentialReview.securedAccess')}
                  </span>
                </h3>
                {loadingUrls ? (
                  <div className="flex items-center gap-2 p-3 text-muted-foreground">
                    <BrandLoader className="h-4 w-4 animate-spin" />
                    <span className="text-sm">{t('credentialReview.loadingDocumentLinks')}</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {credential.document_urls.map((filePath, idx) => {
                      const signedUrl = signedUrls[filePath];
                      return signedUrl ? (
                        <a
                          key={idx}
                          href={signedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors"
                        >
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm flex-1 truncate">{filePath.split('/').pop()}</span>
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        </a>
                      ) : (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-3 bg-secondary/50 rounded-lg text-muted-foreground"
                        >
                          <FileText className="h-4 w-4" />
                          <span className="text-sm flex-1 truncate">{filePath.split('/').pop()}</span>
                          <span className="text-xs">{t('credentialReview.accessUnavailable')}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Timeline */}
          <Separator />
          <div>
            <h3 className="font-medium mb-3">{t('credentialReview.timeline')}</h3>
            <div className="text-sm space-y-1">
              <p>
                <span className="text-muted-foreground">{t('credentialReview.submitted')}</span>{' '}
                {credential.submitted_at
                  ? format(new Date(credential.submitted_at), 'MMM d, yyyy h:mm a')
                  : t('credentialReview.notSubmitted')}
              </p>
              {credential.reviewed_at && (
                <p>
                  <span className="text-muted-foreground">{t('credentialReview.reviewed')}</span>{' '}
                  {format(new Date(credential.reviewed_at), 'MMM d, yyyy h:mm a')}
                </p>
              )}
            </div>
          </div>

          {/* Previous Rejection Reason */}
          {credential.status === 'rejected' && credential.rejection_reason && (
            <>
              <Separator />
              <div>
                <h3 className="font-medium mb-2 text-destructive">{t('credentialReview.rejectionReasonTitle')}</h3>
                <p className="text-sm bg-destructive/10 p-3 rounded-lg">
                  {credential.rejection_reason}
                </p>
              </div>
            </>
          )}

          {/* Rejection Form */}
          {showRejectForm && (
            <div className="space-y-3">
              <Label htmlFor="rejection-reason">{t('credentialReview.rejectionReasonLabel')}</Label>
              <Textarea
                id="rejection-reason"
                placeholder={t('credentialReview.rejectionReasonPlaceholder')}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {isPending && !showRejectForm && (
            <>
              <Button variant="outline" onClick={onClose}>
                {t('credentialReview.cancel')}
              </Button>
              <Button
                variant="destructive"
                onClick={() => setShowRejectForm(true)}
              >
                <XCircle className="h-4 w-4 mr-2" />
                {t('credentialReview.reject')}
              </Button>
              <Button
                onClick={handleApprove}
                disabled={processing || !registerChecked}
                title={!registerChecked ? t('credentialReview.registerCheckedRequired') : undefined}
                className="bg-success hover:bg-success/90"
              >
                {processing ? (
                  <BrandLoader className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                )}
                {t('credentialReview.approve')}
              </Button>
            </>
          )}

          {showRejectForm && (
            <>
              <Button variant="outline" onClick={() => setShowRejectForm(false)}>
                {t('credentialReview.back')}
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={processing || !rejectionReason.trim()}
              >
                {processing ? (
                  <BrandLoader className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                {t('credentialReview.confirmRejection')}
              </Button>
            </>
          )}

          {!isPending && (
            <Button variant="outline" onClick={onClose}>
              {t('credentialReview.close')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
