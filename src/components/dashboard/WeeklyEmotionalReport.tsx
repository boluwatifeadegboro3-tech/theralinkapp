import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart3, X } from 'lucide-react';
import { startOfWeek, endOfWeek, getISOWeek } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export function WeeklyEmotionalReport() {
  const { user } = useAuth();
  const now = new Date();
  const currentWeek = `${now.getFullYear()}-W${getISOWeek(now)}`;
  const [dismissed, setDismissed] = useState(() => {
    return localStorage.getItem('weekly-report-seen') === currentWeek;
  });

  // Only show on Sundays or if not yet seen this week
  const isSunday = now.getDay() === 0;
  const shouldShow = (isSunday || localStorage.getItem('weekly-report-seen') !== currentWeek) && !dismissed;

  const weekStart = startOfWeek(now, { weekStartsOn: 1 }).toISOString();
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 }).toISOString();

  const { data } = useQuery({
    queryKey: ['weekly-report', user?.id, currentWeek],
    queryFn: async () => {
      if (!user) return null;

      const [checkInsRes, spiralsRes] = await Promise.all([
        supabase
          .from('check_ins')
          .select('mood_int, stress_int')
          .eq('user_id', user.id)
          .gte('created_at', weekStart)
          .lte('created_at', weekEnd),
        supabase
          .from('spiral_sessions')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', weekStart)
          .lte('created_at', weekEnd),
      ]);

      const checkIns = checkInsRes.data || [];
      const spirals = spiralsRes.data || [];

      const avgStress = checkIns.length > 0
        ? checkIns.reduce((s, c) => s + c.stress_int, 0) / checkIns.length
        : null;

      return {
        showedUp: checkIns.length,
        handledStress: spirals.length,
        avgStress,
      };
    },
    enabled: !!user && shouldShow,
    staleTime: 300_000,
  });

  const handleDismiss = () => {
    localStorage.setItem('weekly-report-seen', currentWeek);
    setDismissed(true);
  };

  if (!shouldShow || !data || data.showedUp === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="mb-6"
      >
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <h3 className="font-bold text-foreground">Your Week in Review</h3>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleDismiss}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <ul className="space-y-2 text-sm text-foreground">
              <li>📝 You showed up <strong>{data.showedUp}</strong> time{data.showedUp !== 1 ? 's' : ''} this week.</li>
              {data.handledStress > 0 && (
                <li>💪 You handled stress <strong>{data.handledStress}</strong> time{data.handledStress !== 1 ? 's' : ''}.</li>
              )}
              {data.avgStress !== null && (
                <li>
                  📊 Your average stress level: <strong>{data.avgStress.toFixed(1)}/10</strong>
                </li>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-4" onClick={handleDismiss}>
              Got it
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}
