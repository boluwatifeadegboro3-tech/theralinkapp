import { useSubscriptionContext } from '@/lib/subscription-context';

// Drop-in replacement: all consumers keep the same import and return type
export function useSubscription() {
  return useSubscriptionContext();
}
