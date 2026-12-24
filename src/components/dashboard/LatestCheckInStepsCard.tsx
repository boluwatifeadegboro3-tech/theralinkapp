import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ClipboardList } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { getCompletedCheckInSteps } from '@/lib/checkin/planReturn';
import { riseIn } from '@/lib/motion';
import { Card, CardContent } from '@/components/ui/card';
import { useSay } from '@/i18n/plain';

type Step = { id: string; title: string; detail?: string; durationMin?: number | null; route?: string };

/**
 * Keeps the steps chosen after a check-in reachable for 48 hours, so a person
 * who isn't ready to do them right away never loses them.
 */
export function LatestCheckInStepsCard() {
  const say = useSay();
  const { user } = useAuth();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const { data } = useQuery({
    queryKey: ['latest-checkin-steps', user?.id],
    enabled: !!user,
    staleTime: 30_000,
    queryFn: async () => {
      const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from('check_ins')
        .select('id, created_at, next_steps')
        .eq('user_id', user!.id)
        .not('next_steps', 'is', null)
        .gte('created_at', since)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      return data as { id: string; created_at: string; next_steps: { steps?: Step[] } | null } | null;
    },
  });

  const steps = data?.next_steps?.steps ?? [];
  if (!data || steps.length === 0) return null;
  const done = new Set(getCompletedCheckInSteps(data.id));
  const remaining = steps.filter((s) => !done.has(s.id));
  if (remaining.length === 0) return null;
  const open = () => navigate(`/check-in?resume=${encodeURIComponent(data.id)}`);

  return (
    <motion.div
      initial={reduceMotion ? false : riseIn.initial}
      animate={riseIn.animate}
      transition={riseIn.transition}
    >
    <Card>
    <CardContent className="p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <ClipboardList className="h-4 w-4 text-primary" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">{say('From your last check-in')}</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{say("Saved for whenever you're ready.")}</p>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {remaining.slice(0, 3).map((s) => (
          <li key={s.id}>
            <button type="button" onClick={open} className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left hover:border-primary/40">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">{s.title}</span>
                {s.durationMin != null && <span className="text-xs text-muted-foreground">{say('{{durationMin}} min', { durationMin: s.durationMin })}</span>}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={open} className="mt-3 text-xs font-semibold text-primary hover:underline">
        {remaining.length > 3 ? say('See all {{number}} steps', { number: remaining.length }) : say('Open these steps')}
      </button>
    </CardContent>
    </Card>
    </motion.div>
  );
}
