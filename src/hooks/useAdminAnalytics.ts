import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { startOfDay, subDays, startOfWeek, endOfWeek } from 'date-fns';
import { format } from '@/lib/dateFormat';
export interface DailyMetric {
  date: string;
  count: number;
}

export interface TrackStats {
  trackId: string;
  name: string;
  enrollments: number;
  completions: number;
  completionRate: number;
}

export interface CircleStats {
  circleId: string;
  title: string;
  memberCount: number;
  activeCount: number;
  waitlistCount: number;
}

export interface SignupSourceRow {
  label: string;
  count: number;
}

export interface AnalyticsData {
  // User growth
  dailyRegistrations: DailyMetric[];
  totalUsers: number;
  newUsersThisWeek: number;
  userGrowthPercent: number;
  
  // Engagement
  dailyCheckIns: DailyMetric[];
  avgCheckInsPerUser: number;
  checkInGrowthPercent: number;
  dailyActiveUsers: number;
  weeklyActiveUsers: number;
  
  // Tracks
  trackStats: TrackStats[];
  totalModulesCompleted: number;
  avgModulesPerUser: number;
  
  // Circles
  circleStats: CircleStats[];
  totalCircleMembers: number;
  activeCircleMembers: number;
  
  // Risk monitoring
  dailyRiskFlags: DailyMetric[];
  unresolvedFlags: number;
  avgResolutionTimeHours: number;
  flagsThisWeek: number;
  resolvedThisWeek: number;

  // Signup attribution (admin-only)
  signupSources: SignupSourceRow[];
  topCampaigns: SignupSourceRow[];
  signupByProvider: SignupSourceRow[];

  // Therapist counts
  totalTherapists: number;
  paidTherapists: number;
}

export function useAdminAnalytics(dateRange: number = 30) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);

    try {
      const now = new Date();
      const startDate = subDays(now, dateRange);
      const weekStart = startOfWeek(now);
      const weekEnd = endOfWeek(now);
      const prevWeekStart = subDays(weekStart, 7);
      const prevWeekEnd = subDays(weekEnd, 7);

      // Fetch all data in parallel
      const [
        profilesResult,
        checkInsResult,
        prevWeekCheckInsResult,
        trackProgressResult,
        moduleCompletionsResult,
        circlesResult,
        circleMembersResult,
        riskFlagsResult,
        tracksResult,
      ] = await Promise.all([
        // User registrations
        supabase
          .from('profiles')
          .select('id, created_at')
          .gte('created_at', startDate.toISOString()),
        
        // Check-ins current period
        supabase
          .from('check_ins')
          .select('id, user_id, created_at')
          .gte('created_at', startDate.toISOString()),
        
        // Check-ins previous week (for comparison)
        supabase
          .from('check_ins')
          .select('id, created_at')
          .gte('created_at', prevWeekStart.toISOString())
          .lt('created_at', weekStart.toISOString()),
        
        // Track progress
        supabase
          .from('user_track_progress')
          .select('id, user_id, track_id, is_active'),
        
        // Module completions
        supabase
          .from('module_completions')
          .select('id, user_id, module_id, completed_at')
          .gte('completed_at', startDate.toISOString()),
        
        // Circles
        supabase
          .from('circles')
          .select('id, title, topic'),
        
        // Circle members
        supabase
          .from('circle_members')
          .select('id, circle_id, user_id, status'),
        
        // Risk flags
        supabase
          .from('risk_flags')
          .select('id, created_at, resolved')
          .gte('created_at', startDate.toISOString()),
        
        // Tracks
        supabase
          .from('tracks')
          .select('id, name'),
      ]);

      // Signup attribution + therapist counts (admin-only; RLS enforces)
      const [attributionResult, therapistAppsResult, paidTherapistsResult] = await Promise.all([
        supabase
          .from('signup_attributions' as any)
          .select('source_label, utm_campaign, provider, created_at')
          .gte('created_at', startDate.toISOString()),
        supabase
          .from('therapist_applications')
          .select('id', { count: 'exact', head: true }),
        supabase
          .from('therapist_subscriptions')
          .select('id', { count: 'exact', head: true })
          .in('status', ['active', 'trialing']),
      ]);
      const attributions = (attributionResult.data as any[]) || [];
      const totalTherapists = therapistAppsResult.count || 0;
      const paidTherapists = paidTherapistsResult.count || 0;

      const tally = (key: 'source_label' | 'utm_campaign' | 'provider') => {
        const m = new Map<string, number>();
        for (const a of attributions) {
          const v = (a[key] as string) || (key === 'source_label' ? 'direct' : null);
          if (!v) continue;
          m.set(v, (m.get(v) || 0) + 1);
        }
        return [...m.entries()]
          .map(([label, count]) => ({ label, count }))
          .sort((a, b) => b.count - a.count);
      };
      const signupSources = tally('source_label');
      const topCampaigns = tally('utm_campaign').slice(0, 5);
      const signupByProvider = tally('provider');

      // Get total users count
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      const profiles = profilesResult.data || [];
      const checkIns = checkInsResult.data || [];
      const prevWeekCheckIns = prevWeekCheckInsResult.data || [];
      const trackProgress = trackProgressResult.data || [];
      const moduleCompletions = moduleCompletionsResult.data || [];
      const circles = circlesResult.data || [];
      const circleMembers = circleMembersResult.data || [];
      const riskFlags = riskFlagsResult.data || [];
      const tracks = tracksResult.data || [];

      // Process daily registrations
      const dailyRegistrations = processDaily(profiles, 'created_at', dateRange);
      
      // Calculate new users this week
      const newUsersThisWeek = profiles.filter(
        p => new Date(p.created_at) >= weekStart
      ).length;
      
      // Calculate growth percent (compare to previous week)
      const prevWeekUsers = profiles.filter(
        p => new Date(p.created_at) >= prevWeekStart && new Date(p.created_at) < weekStart
      ).length;
      const userGrowthPercent = prevWeekUsers > 0 
        ? ((newUsersThisWeek - prevWeekUsers) / prevWeekUsers) * 100 
        : newUsersThisWeek > 0 ? 100 : 0;

      // Process daily check ins
      const dailyCheckIns = processDaily(checkIns, 'created_at', dateRange);
      
      // Calculate unique active users
      const uniqueUserIds = new Set(checkIns.map(c => c.user_id));
      const avgCheckInsPerUser = uniqueUserIds.size > 0 
        ? checkIns.length / uniqueUserIds.size 
        : 0;

      // Calculate DAU/WAU
      const today = startOfDay(now);
      const dailyActiveUsers = new Set(
        checkIns.filter(c => new Date(c.created_at) >= today).map(c => c.user_id)
      ).size;
      
      const weeklyActiveUsers = new Set(
        checkIns.filter(c => new Date(c.created_at) >= weekStart).map(c => c.user_id)
      ).size;

      // Check-in growth
      const thisWeekCheckIns = checkIns.filter(
        c => new Date(c.created_at) >= weekStart
      ).length;
      const checkInGrowthPercent = prevWeekCheckIns.length > 0
        ? ((thisWeekCheckIns - prevWeekCheckIns.length) / prevWeekCheckIns.length) * 100
        : thisWeekCheckIns > 0 ? 100 : 0;

      // Process track stats
      const trackStats: TrackStats[] = tracks.map(track => {
        const enrollments = trackProgress.filter(tp => tp.track_id === track.id).length;
        const activeEnrollments = trackProgress.filter(
          tp => tp.track_id === track.id && tp.is_active
        ).length;
        
        return {
          trackId: track.id,
          name: track.name,
          enrollments,
          completions: activeEnrollments,
          completionRate: enrollments > 0 ? (activeEnrollments / enrollments) * 100 : 0,
        };
      }).sort((a, b) => b.enrollments - a.enrollments);

      // Process circle stats
      const circleStats: CircleStats[] = circles.map(circle => {
        const members = circleMembers.filter(cm => cm.circle_id === circle.id);
        const activeCount = members.filter(m => m.status === 'active').length;
        const waitlistCount = members.filter(m => m.status === 'waitlist').length;
        
        return {
          circleId: circle.id,
          title: circle.title,
          memberCount: members.length,
          activeCount,
          waitlistCount,
        };
      }).sort((a, b) => b.memberCount - a.memberCount);

      const totalCircleMembers = circleMembers.length;
      const activeCircleMembers = circleMembers.filter(m => m.status === 'active').length;

      // Process risk flags
      const dailyRiskFlags = processDaily(riskFlags, 'created_at', dateRange);
      const unresolvedFlags = riskFlags.filter(f => !f.resolved).length;
      const flagsThisWeek = riskFlags.filter(
        f => new Date(f.created_at) >= weekStart
      ).length;
      const resolvedThisWeek = riskFlags.filter(
        f => f.resolved && new Date(f.created_at) >= weekStart
      ).length;

      // Unique users in module completions
      const completionUserIds = new Set(moduleCompletions.map(mc => mc.user_id));
      const avgModulesPerUser = completionUserIds.size > 0
        ? moduleCompletions.length / completionUserIds.size
        : 0;

      setData({
        dailyRegistrations,
        totalUsers: totalUsers || 0,
        newUsersThisWeek,
        userGrowthPercent,
        dailyCheckIns,
        avgCheckInsPerUser,
        checkInGrowthPercent,
        dailyActiveUsers,
        weeklyActiveUsers,
        trackStats,
        totalModulesCompleted: moduleCompletions.length,
        avgModulesPerUser,
        circleStats,
        totalCircleMembers,
        activeCircleMembers,
        dailyRiskFlags,
        unresolvedFlags,
        avgResolutionTimeHours: 24, // Placeholder - would need timestamps to calculate
        flagsThisWeek,
        resolvedThisWeek,
        signupSources,
        topCampaigns,
        signupByProvider,
        totalTherapists,
        paidTherapists,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchAnalytics run after its awaited calls resolve, not synchronously in this effect
    fetchAnalytics();
  }, [dateRange]);

  return { data, loading, error, refetch: fetchAnalytics };
}

function processDaily(
  items: { created_at?: string; completed_at?: string }[],
  dateField: 'created_at' | 'completed_at',
  days: number
): DailyMetric[] {
  const now = new Date();
  const result: DailyMetric[] = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(now, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const count = items.filter(item => {
      const itemDate = item[dateField];
      if (!itemDate) return false;
      return format(new Date(itemDate), 'yyyy-MM-dd') === dateStr;
    }).length;
    
    result.push({ date: dateStr, count });
  }
  
  return result;
}
