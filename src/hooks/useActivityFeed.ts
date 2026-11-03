import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { calculateGeneralStreak, getStreakMilestone } from '@/lib/streakUtils';

export type ActivityType = 'check-in' | 'reflection' | 'skill' | 'spiral' | 'module' | 'thought-challenge';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  date: string; // ISO string
  data: Record<string, any>;
}

export type DateRange = 7 | 30 | 90 | 'all';

export function useActivityFeed(dateRange: DateRange = 30, filter: ActivityType | 'all' = 'all') {
  const { user } = useAuth();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- guard clause before kicking off the async fetch below, not derivable from render
    if (!user) { setLoading(false); return; }

    let cancelled = false;

    const fetchAll = async () => {
      setLoading(true);
      const cutoff = dateRange === 'all' ? undefined : new Date(Date.now() - dateRange * 86400000).toISOString();

      const queries = await Promise.all([
        // Check-ins
        (() => {
          let q = supabase.from('check_ins').select('id, mood_int, stress_int, reflection_text, feeling_tags, created_at').eq('user_id', user.id).order('created_at', { ascending: false });
          if (cutoff) q = q.gte('created_at', cutoff);
          return q;
        })(),
        // Skill practice
        (() => {
          let q = supabase.from('skill_practice_log').select('id, practiced_at, duration_seconds, confidence_rating, skill_id, skill_library(name)').eq('user_id', user.id).order('practiced_at', { ascending: false });
          if (cutoff) q = q.gte('practiced_at', cutoff);
          return q;
        })(),
        // Spiral sessions
        (() => {
          let q = supabase.from('spiral_sessions').select('id, started_at, trigger_tags, selected_action, state_stabilised').eq('user_id', user.id).order('started_at', { ascending: false });
          if (cutoff) q = q.gte('started_at', cutoff);
          return q;
        })(),
        // Module completions
        (() => {
          let q = supabase.from('module_completions').select('id, completed_at, modules(title, track_id)').eq('user_id', user.id).order('completed_at', { ascending: false });
          if (cutoff) q = q.gte('completed_at', cutoff);
          return q;
        })(),
        // Thought challenges
        (() => {
          let q = supabase.from('thought_challenges').select('id, created_at, situation, emotion, balanced_thought').eq('user_id', user.id).order('created_at', { ascending: false });
          if (cutoff) q = q.gte('created_at', cutoff);
          return q;
        })(),
      ]);

      const [checkIns, skills, spirals, modules, thoughts] = queries;
      const items: ActivityItem[] = [];

      // Check-ins & reflections
      (checkIns.data || []).forEach((c: any) => {
        items.push({ id: c.id, type: 'check-in', date: c.created_at, data: { mood_int: c.mood_int, stress_int: c.stress_int, feeling_tags: c.feeling_tags } });
        if (c.reflection_text) {
          items.push({ id: `${c.id}-ref`, type: 'reflection', date: c.created_at, data: { text: c.reflection_text, mood_int: c.mood_int } });
        }
      });

      // Skills
      (skills.data || []).forEach((s: any) => {
        items.push({ id: s.id, type: 'skill', date: s.practiced_at, data: { skill_name: s.skill_library?.name || 'Unknown Skill', duration_seconds: s.duration_seconds, confidence_rating: s.confidence_rating } });
      });

      // Spirals
      (spirals.data || []).forEach((sp: any) => {
        items.push({ id: sp.id, type: 'spiral', date: sp.started_at, data: { trigger_tags: sp.trigger_tags, selected_action: sp.selected_action, state_stabilised: sp.state_stabilised } });
      });

      // Modules
      (modules.data || []).forEach((m: any) => {
        items.push({ id: m.id, type: 'module', date: m.completed_at, data: { title: m.modules?.title || 'Unknown Module' } });
      });

      // Thought challenges
      (thoughts.data || []).forEach((t: any) => {
        items.push({ id: t.id, type: 'thought-challenge', date: t.created_at, data: { situation: t.situation, emotion: t.emotion, balanced_thought: t.balanced_thought } });
      });

      items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      if (cancelled) return;
      setActivities(items);
      setLoading(false);
    };

    fetchAll();
    return () => { cancelled = true; };
  }, [user, dateRange]);

  const filtered = useMemo(() => {
    if (filter === 'all') return activities;
    return activities.filter(a => a.type === filter);
  }, [activities, filter]);

  const streak = useMemo(() => {
    const dates = [...new Set(activities.map(a => new Date(a.date).toDateString()))];
    return calculateGeneralStreak(dates);
  }, [activities]);

  const milestone = useMemo(() => getStreakMilestone(streak), [streak]);

  const grouped = useMemo(() => {
    const groups: Record<string, ActivityItem[]> = {};
    filtered.forEach(item => {
      const d = new Date(item.date);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      let label: string;
      if (d.toDateString() === today.toDateString()) label = 'Today';
      else if (d.toDateString() === yesterday.toDateString()) label = 'Yesterday';
      else label = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      
      if (!groups[label]) groups[label] = [];
      groups[label].push(item);
    });
    return groups;
  }, [filtered]);

  return { activities: filtered, grouped, streak, milestone, loading };
}
