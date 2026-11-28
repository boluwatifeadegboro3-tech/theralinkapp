export interface StripeConnectStatus {
  eligible?: boolean;
  connected: boolean;
  charges_enabled: boolean;
  details_submitted: boolean;
  payouts_enabled?: boolean;
  requirements?: string[];
  pending_verification?: boolean;
}

export function connectState(status: StripeConnectStatus): 'ineligible' | 'not-started' | 'action-needed' | 'reviewing' | 'ready' {
  if (status.eligible === false) return 'ineligible';
  if (status.charges_enabled) return 'ready';
  if (!status.connected) return 'not-started';
  if (status.pending_verification && !status.requirements?.length) return 'reviewing';
  return 'action-needed';
}