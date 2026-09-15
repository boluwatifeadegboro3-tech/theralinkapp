import { SessionRequestsCard } from './SessionRequestsCard';

/**
 * Dedicated Requests view for the therapist workspace.
 * Wraps the unified SessionRequestsCard inbox (connection + session,
 * received + sent, with status filters) as its own full-page destination.
 */
export function TherapistRequestsView() {
  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full">
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-foreground">Requests needing a response</h1>
        <p className="text-sm text-muted-foreground mt-1">
          One inbox for every connection and session request — received or sent.
        </p>
      </div>
      <SessionRequestsCard />
    </div>
  );
}
