import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Shield } from 'lucide-react';
import { startOfWeek } from 'date-fns';

export function SpiralHistoryCard() {
  const { user } = useAuth();

  const { data } = useQuery({
    queryKey: ['spiral-history-week', user?.id],
    queryFn: async () => {
      if (!user) return null;
      const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }).toISOString();
      const { data, error } = await supabase
        .from('spiral_sessions')
        .select('id, trigger_tags, selected_action')
        .eq('user_id', user.id)
        .gte('started_at', weekStart)
        .order('started_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
    staleTime: 30_000,
  });

  if (!data || data.length === 0) return null;

  // Find most common trigger
  const tagCounts: Record<string, number> = {};
  data.forEach((s) => {
    (s.trigger_tags as string[] | null)?.forEach((t) => {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    });
  });
  const topTrigger = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-3 mb-2">
        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
          <Shield className="h-4 w-4 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            You've handled {data.length} spiral{data.length !== 1 ? 's' : ''} this week.
          </p>
          <p className="text-xs text-muted-foreground">That takes real strength.</p>
        </div>
      </div>
      {topTrigger && (
        <p className="text-xs text-muted-foreground mt-1 pl-12">
          Most common trigger: <span className="text-foreground font-medium">{topTrigger}</span>
        </p>
      )}
    </div>
  );
}
