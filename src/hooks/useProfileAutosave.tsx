import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

/**
 * Debounced per-field autosave for the `profiles` table. Skips the first render
 * (so the initial hydration doesn't rewrite the row) and writes only the given
 * payload keys 600ms after the last change.
 *
 * Returns "idle" | "saving" | "saved" so a small status chip can render next
 * to the section.
 */
export function useProfileAutosave(
  userId: string | undefined,
  payload: Record<string, any>,
  deps: React.DependencyList,
  delay = 600
) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const { toast } = useToast();
  const { t } = useTranslation('settings');
  const first = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!userId) return;
    if (first.current) {
      first.current = false;
      return;
    }
    if (timer.current) clearTimeout(timer.current);
    setStatus('saving');
    timer.current = setTimeout(async () => {
      const { error } = await supabase.from('profiles').update(payload as any).eq('id', userId);
      if (error) {
        setStatus('idle');
        toast({ title: t('tone.saveFailedTitle'), description: error.message, variant: 'destructive' });
        return;
      }
      setStatus('saved');
      if (savedTimer.current) clearTimeout(savedTimer.current);
      savedTimer.current = setTimeout(() => setStatus('idle'), 1800);
    }, delay);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return status;
}

export function SavedChip({ status }: { status: 'idle' | 'saving' | 'saved' }) {
  const { t } = useTranslation('settings');
  if (status === 'idle') return null;
  return (
    <span className="text-[11px] text-muted-foreground">
      {status === 'saving' ? t('tone.saving') : t('tone.saved')}
    </span>
  );
}
