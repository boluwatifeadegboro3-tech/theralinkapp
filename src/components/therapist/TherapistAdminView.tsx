import { TherapistSubscriptionCard } from './TherapistSubscriptionCard';
import { CredentialSubmissionForm } from './CredentialSubmissionForm';
import { VerificationStatus } from './VerificationStatus';
import { ModerationTab } from './ModerationTab';

export function TherapistAdminView() {
  return (
    <div className="p-6 space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Admin</h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your subscription, verification, and moderation settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <TherapistSubscriptionCard />
          <VerificationStatus />
          <CredentialSubmissionForm />
        </div>
        <div>
          <ModerationTab />
        </div>
      </div>
    </div>
  );
}
