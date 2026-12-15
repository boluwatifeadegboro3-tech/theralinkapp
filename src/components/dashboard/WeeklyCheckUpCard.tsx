import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ClipboardCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { isCheckUpDue, isCheckUpSnoozed } from '@/lib/weeklyCheckUp';

/** Shown on Home only when no complete set of five ratings exists in the last 7 days. */
export function WeeklyCheckUpCard() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { data: due } = useQuery({
    queryKey: ['weekly-checkup-due', user?.id],
    enabled: !!user,
    staleTime: 60_000,
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
      const { data, error } = await supabase.from('check_ins')
        .select('created_at,wellbeing_inputs').eq('user_id', user!.id).eq('entry_type', 'check_in')
        .gte('created_at', since).not('wellbeing_inputs', 'is', null).limit(50);
      if (error) return false;
      return isCheckUpDue(data ?? []);
    },
  });
  if (!due || isCheckUpSnoozed()) return null;
  return (
    <Link
      to="/check-up"
      className="flex min-h-[72px] items-center gap-3.5 rounded-[22px] border border-border/70 bg-card px-4 py-3.5 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-forest/10 text-forest">
        <ClipboardCheck className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-semibold text-foreground">{t('weeklyCheckUp.cardTitle', 'Weekly check-up')}</span>
        <span className="block text-[13.5px] text-muted-foreground">{t('weeklyCheckUp.cardBody', '5 quick ratings for your Wellbeing Score')}</span>
      </span>
      <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
