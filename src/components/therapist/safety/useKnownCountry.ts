import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { useAuth } from '@/lib/auth';
import { toCountryCode } from '@/lib/crisisDirectory';

/**
 * The country whose emergency number to show: the one this person chose, or the
 * one on their profile. Never the browser's language, which is only a guess: a
 * therapist in the UK with an American browser would be told to call 911.
 */
export function useKnownCountry(): string | null {
  const { country } = useCrisisCountry();
  const { profile } = useAuth();
  return country ?? toCountryCode(profile?.country);
}
