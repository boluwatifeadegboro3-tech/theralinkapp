import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

export type PulsePrompt = {
  id: string;
  prompt_key: string;
  prompt_text: string;
  kind: string;
  dimension: string | null;
  scale_min: number;
  scale_max: number;
  scale_low_label: string | null;
  scale_high_label: string | null;
  expires_at: string;
  answered_at: string | null;
  dismissed_at: string | null;
};

// Returns the most recent still-active pulse prompt for the current user, or
// null. Refreshes on window focus so the badge disappears once answered
// elsewhere.
export function useActivePulsePrompt(): { prompt: PulsePrompt | null; refresh: () => void } {
  const { user } = useAuth();
  const [prompt, setPrompt] = useState<PulsePrompt | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!user) { setPrompt(null); return; }
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('pulse_prompts')
        .select('id, prompt_key, prompt_text, kind, dimension, scale_min, scale_max, scale_low_label, scale_high_label, expires_at, answered_at, dismissed_at')
        .eq('user_id', user.id)
        .is('answered_at', null)
        .is('dismissed_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1);
      if (!cancelled) setPrompt((data?.[0] as PulsePrompt | undefined) ?? null);
    })();
    return () => { cancelled = true; };
  }, [user, tick]);

  useEffect(() => {
    const onFocus = () => setTick(t => t + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  return { prompt, refresh: () => setTick(t => t + 1) };
}
