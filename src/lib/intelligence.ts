import { supabase } from '@/integrations/supabase/client';

/**
 * Trigger a rebuild of the shared intelligence profile.
 * Safe to call from anywhere — failures are swallowed to avoid blocking UX.
 */
export function triggerIntelligenceUpdate(): void {
  supabase.functions.invoke('update-intelligence-profile', { body: {} }).catch(() => {
    // Intelligence is best-effort; the user should not see errors here.
  });
}
