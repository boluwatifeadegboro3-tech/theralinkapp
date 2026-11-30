import { useQuery } from '@tanstack/react-query';
import { Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { CardHeader } from '@/components/growth/CardHeader';
import { mirrorInsights } from '@/lib/dailyRhythm';

/** "What we've noticed": patterns drawn only from the person's own ratings and answers. */
export function MirrorCard() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ['mirror-insights', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const since = new Date(Date.now() - 60 * 86_400_000).toISOString();
      const [c, a] = await Promise.all([
        supabase.from('check_ins').select('created_at, stress_int, mood_int').eq('user_id', user!.id).gte('created_at', since).limit(600),
        supabase.from('action_completions').select('action_title, found_helpful').eq('user_id', user!.id).gte('completed_at', since).limit(600),
      ]);
      return mirrorInsights(c.data ?? [], a.data ?? []);
    },
  });
  if (!data) return null;
  return (
    <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm sm:p-6">
      <CardHeader icon={Eye} title="What we've noticed" />
      {data.length === 0 ? (
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Patterns show here once there are enough check-ins and "did this help?" answers. Nothing is guessed.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {data.map((i) => (
            <li key={i.id} className="rounded-xl bg-muted/40 px-4 py-3">
              <p className="text-[15px] text-foreground">{i.text}</p>
              <p className="mt-1 text-xs text-muted-foreground">{i.basis} in the last 60 days</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
