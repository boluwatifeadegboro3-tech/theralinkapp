import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { PendingInvitationsCard } from '@/components/client/PendingInvitationsCard';
import { ConnectionsCard } from '@/components/dashboard/ConnectionsCard';
import { NextSessionPill } from '@/components/client';
import { useSmartBack } from '@/hooks/useSmartBack';

/** Your support: sessions, invitations and connections, opened from the dashboard once someone has a therapist. */
export default function YourSupport() {
  const { goBack } = useSmartBack('/dashboard');
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-5 pb-28">
      <Button variant="ghost" size="sm" onClick={() => goBack()} className="-ml-2 gap-1.5"><ArrowLeft className="h-4 w-4" aria-hidden="true" />Go back</Button>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Your support</h1>
        <p className="text-sm text-muted-foreground">Upcoming sessions, invitations and the people supporting you.</p>
      </header>
      <PageErrorBoundary>
        <div className="space-y-3">
          <NextSessionPill className="w-full" />
          <PendingInvitationsCard />
          <ConnectionsCard />
        </div>
      </PageErrorBoundary>
    </main>
  );
}
