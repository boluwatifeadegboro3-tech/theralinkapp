import { useMemo, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface DailyGoal {
  id: string;
  label: string;
  completed: boolean;
  weight: number;
  icon: string;
  route: string;
}

interface DailyGoalsData {
  goals: DailyGoal[];
  percentage: number;
  completedCount: number;
  totalCount: number;
}

export function useDailyGoals(): DailyGoalsData {
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  const { data, refetch } = useQuery({
    queryKey: ['daily-goals', user?.id, today],
    queryFn: async () => {
      if (!user) return { checkedIn: false, practicedSkill: false, readQuote: false, journaled: false };

      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayISO = todayStart.toISOString();

      // Run all queries in parallel
      const [checkInRes, skillRes, journalRes] = await Promise.all([
        // Check-in today
        supabase
          .from('check_ins')
          .select('id')
          .eq('user_id', user.id)
          .gte('created_at', todayISO)
          .limit(1),
        // Skill practice today
        supabase
          .from('skill_practice_log')
          .select('id')
          .eq('user_id', user.id)
          .gte('practiced_at', todayISO)
          .limit(1),
        // Journal / reflection today (check-in with reflection_text)
        supabase
          .from('check_ins')
          .select('id, reflection_text')
          .eq('user_id', user.id)
          .gte('created_at', todayISO)
          .not('reflection_text', 'is', null)
          .limit(1),
      ]);

      // Quote read - tracked in localStorage since it's a client-side action
      const quoteKey = `quote_read_${today}`;
      const readQuote = localStorage.getItem(quoteKey) === 'true';

      return {
        checkedIn: (checkInRes.data?.length ?? 0) > 0,
        practicedSkill: (skillRes.data?.length ?? 0) > 0,
        readQuote,
        journaled: (journalRes.data?.length ?? 0) > 0,
      };
    },
    enabled: !!user,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
  });

  // Reactively refetch when DailyQuote marks the quote as read
  useEffect(() => {
    const handler = () => refetch();
    window.addEventListener('daily-goals-refresh', handler);
    return () => window.removeEventListener('daily-goals-refresh', handler);
  }, [refetch]);

  const goals = useMemo<DailyGoal[]>(() => {
    const d = data ?? { checkedIn: false, practicedSkill: false, readQuote: false, journaled: false };
    return [
      { id: 'checkin', label: 'Daily check-in', completed: d.checkedIn, weight: 40, icon: '✓', route: '/check-in' },
      { id: 'skill', label: 'Practice a skill', completed: d.practicedSkill, weight: 30, icon: '🧘', route: '/skill-library' },
      { id: 'quote', label: 'Read daily quote', completed: d.readQuote, weight: 15, icon: '💬', route: '#quote' },
      { id: 'journal', label: 'Write a reflection', completed: d.journaled, weight: 15, icon: '📝', route: '#reflection-writer' },
    ];
  }, [data]);

  const percentage = useMemo(() => {
    return goals.reduce((sum, g) => sum + (g.completed ? g.weight : 0), 0);
  }, [goals]);

  const completedCount = goals.filter(g => g.completed).length;

  return { goals, percentage, completedCount, totalCount: goals.length };
}
