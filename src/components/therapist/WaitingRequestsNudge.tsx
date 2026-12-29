import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { LoadFailed } from '@/components/common/LoadFailed';
export function WaitingRequestsNudge() {
  const say = useSay();
  const { user } = useAuth();
  const q = useQuery({ queryKey: ['waiting-requests', user?.id], enabled: !!user, refetchInterval: 60_000, queryFn: async () => {
    const { data, error } = await supabase.rpc('therapist_waiting_summary' as never);
    if (error) throw error;
    return data as { count: number; overDay: number; oldest: string | null };
  } });
  if (q.isError) return <LoadFailed onRetry={() => void q.refetch()} />;
  if (!q.data?.count) return null;
  return <Link to="/therapist?tab=requests" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-card-border bg-card px-5 py-4 text-sm">
    <span>{q.data.overDay ? say('Requests waiting more than a day: {{number}}', { number: q.data.overDay }) : say('Requests waiting for you: {{number}}', { number: q.data.count })}</span>
    <span className="font-semibold text-forest">{say('Review requests')}</span>
  </Link>;
}
