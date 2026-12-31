import { useQuery } from '@tanstack/react-query';
import { Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { CardHeader } from '@/components/growth/CardHeader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { mirrorInsights } from '@/lib/dailyRhythm';
import { useSay } from '@/i18n/plain';

/** "What we've noticed": patterns drawn only from the person's own ratings and answers. */
export function MirrorCard() {
  const say = useSay();
  const { user } = useAuth();
  const { data: records, isError, refetch } = useQuery({
    queryKey: ['mirror-records', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const since = new Date(Date.now() - 60 * 86_400_000).toISOString();
      const [c, a] = await Promise.all([
        supabase.from('check_ins').select('created_at, stress_int, mood_int').eq('user_id', user!.id).gte('created_at', since).limit(600),
        supabase.from('action_completions').select('action_title, action_source, found_helpful').eq('user_id', user!.id).gte('completed_at', since).limit(600),
      ]);
      const error = c.error ?? a.error;
      if (error) throw error;
      return { checkIns: c.data ?? [], completions: a.data ?? [] };
    },
  });
  if (isError && !records) return <LoadFailed onRetry={() => void refetch()} />;
  if (!records) return null;
  const data = mirrorInsights(records.checkIns, records.completions, say);
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <CardHeader icon={Eye} title={say("What we've noticed")} />
      {data.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{say('Shows once you have more check-ins and "did this help?" answers.')}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {data.map((i) => (
            <li key={i.id} className="rounded-xl bg-muted/40 px-4 py-3">
              <p className="text-[15px] text-foreground">{i.text}</p>
              <p className="mt-1 text-xs text-muted-foreground">{i.basis}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
