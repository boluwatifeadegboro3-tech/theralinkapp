import { SplashScreen } from '@/components/SplashScreen';
import { CheckCircle2, Clock, XCircle, AlertCircle, FileText } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useTherapistCredentials } from '@/hooks/useTherapistCredentials';
import { format } from 'date-fns';

interface VerificationStatusProps {
  onEditClick?: () => void;
}

export function VerificationStatus({ onEditClick }: VerificationStatusProps) {
  const { credential, loading } = useTherapistCredentials();

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <SplashScreen />
        </CardContent>
      </Card>
    );
  }

  if (!credential) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Verification Required
          </CardTitle>
          <CardDescription>
            Submit your credentials to get verified and appear in the therapist marketplace
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Not yet started</AlertTitle>
            <AlertDescription>
              You haven't submitted any credentials yet. Complete the form below to get started.
            </AlertDescription>
          </Alert>
          {onEditClick && (
            <Button onClick={onEditClick} className="mt-4">
              Start Verification
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  const getStatusConfig = () => {
    switch (credential.status) {
      case 'draft':
        return {
          icon: FileText,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          badge: 'secondary' as const,
          title: 'Draft',
          description: 'Your credentials are saved but not submitted for review.',
        };
      case 'pending':
        return {
          icon: Clock,
          color: 'text-warning',
          bgColor: 'bg-warning/10',
          badge: 'outline' as const,
          title: 'Under Review',
          description: 'Your credentials are being reviewed by our team.',
        };
      case 'approved':
        return {
          icon: CheckCircle2,
          color: 'text-success',
          bgColor: 'bg-success/10',
          badge: 'default' as const,
          title: 'Verified',
          description: 'Your credentials have been verified. You appear in the marketplace with a verified badge.',
        };
      case 'rejected':
        return {
          icon: XCircle,
          color: 'text-destructive',
          bgColor: 'bg-destructive/10',
          badge: 'destructive' as const,
          title: 'Rejected',
          description: 'Your credentials were not approved. Please review the feedback and resubmit.',
        };
      default:
        return {
          icon: AlertCircle,
          color: 'text-muted-foreground',
          bgColor: 'bg-muted',
          badge: 'secondary' as const,
          title: 'Unknown',
          description: 'Status unknown.',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full ${config.bgColor} flex items-center justify-center`}>
              <Icon className={`h-6 w-6 ${config.color}`} />
            </div>
            <div>
              <CardTitle className="flex items-center gap-2">
                Verification Status
                <Badge variant={config.badge}>{config.title}</Badge>
              </CardTitle>
              <CardDescription>{config.description}</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Credential Summary */}
        <div className="grid gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">License Type</span>
            <span className="font-medium">{credential.license_type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">License Number</span>
            <span className="font-medium">{credential.license_number}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">State/Region</span>
            <span className="font-medium">{credential.license_state}</span>
          </div>
          {credential.submitted_at && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Submitted</span>
              <span className="font-medium">
                {format(new Date(credential.submitted_at), 'MMM d, yyyy')}
              </span>
            </div>
          )}
          {credential.reviewed_at && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reviewed</span>
              <span className="font-medium">
                {format(new Date(credential.reviewed_at), 'MMM d, yyyy')}
              </span>
            </div>
          )}
        </div>

        {/* Rejection Reason */}
        {credential.status === 'rejected' && credential.rejection_reason && (
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertTitle>Reason for rejection</AlertTitle>
            <AlertDescription>{credential.rejection_reason}</AlertDescription>
          </Alert>
        )}

        {/* Documents Count */}
        {credential.document_urls && credential.document_urls.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>{credential.document_urls.length} document(s) uploaded</span>
          </div>
        )}

        {/* Edit Button */}
        {credential.status !== 'pending' && credential.status !== 'approved' && onEditClick && (
          <Button variant="outline" onClick={onEditClick} className="w-full">
            Edit Credentials
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
