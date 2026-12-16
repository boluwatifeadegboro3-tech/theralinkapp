import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

/** Midnight today, local time, as an ISO string. */
export function startOfToday(now = new Date()): string {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}

/**
 * Today's focus opens with one clear way to check in, until today's check-in
 * is done. Hidden while loading or on a failed read, so it never flashes.
 */
export function DailyCheckInPrompt() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: done = true } = useQuery({
    queryKey: ['checked-in-today', user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const { count, error } = await supabase.from('check_ins')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id).eq('entry_type', 'check_in').gte('created_at', startOfToday());
      if (error) return true;
      return (count ?? 0) > 0;
    },
  });
  useEffect(() => {
    const refresh = () => { void qc.invalidateQueries({ queryKey: ['checked-in-today'] }); };
    window.addEventListener('theralink:check-in-saved', refresh);
    return () => window.removeEventListener('theralink:check-in-saved', refresh);
  }, [qc]);

  if (done) return null;
  return (
    <Link
      to="/check-in"
      className="mb-3 flex items-center gap-3.5 rounded-[20px] bg-forest px-4 py-3.5 text-forest-foreground transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-foreground/10" aria-hidden="true">
        <CircleCheck className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[18px] leading-tight">{t('todaysFocus.checkInPrompt.title', 'How are you today?')}</span>
        <span className="mt-0.5 block text-[13px] text-forest-foreground/80">{t('todaysFocus.checkInPrompt.body', 'One quick rating. About 10 seconds.')}</span>
      </span>
      <span className="shrink-0 rounded-full bg-background px-4 py-2 text-[14px] font-semibold text-forest">{t('todaysFocus.checkInPrompt.cta', 'Check in')}</span>
    </Link>
  );
}
