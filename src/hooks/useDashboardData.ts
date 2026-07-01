import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface CheckIn {
  id: string;
  mood_int: number | null;
  stress_int: number | null;
  created_at: string;
  reflection_text?: string | null;
  feeling_tags?: string[] | null;
}

interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface Module {
  id: string;
  track_id: string;
  title: string;
  order_index: number;
}

interface Completion {
  module_id: string;
  completed_at?: string | null;
}

interface TrackProgress {
  track_id: string;
  is_active: boolean;
}

interface DashboardData {
  checkIns: CheckIn[];
  previousWeekCheckIns: CheckIn[];
  tracks: Track[];
  modules: Module[];
  completions: Completion[];
  activeTrackProgress: TrackProgress | null;
  hasRiskFlag: boolean;
  recentSpiralCount: number;
}

async function fetchDashboardData(userId: string): Promise<DashboardData> {
  const [rpcResult, spiralResult] = await Promise.all([
    supabase.rpc('get_dashboard_data', { p_user_id: userId }),
    supabase
      .from('spiral_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()),
  ]);

  if (rpcResult.error) {
    console.error('Dashboard data fetch error:', rpcResult.error);
    throw rpcResult.error;
  }

  // Cast the JSON response to the expected shape
  const result = rpcResult.data as unknown as {
    checkIns: CheckIn[];
    previousWeekCheckIns: CheckIn[];
    tracks: Track[];
    modules: Module[];
    completions: Completion[];
    activeTrackProgress: TrackProgress | null;
    hasRiskFlag: boolean;
  } | null;

  return {
    checkIns: result?.checkIns || [],
    previousWeekCheckIns: result?.previousWeekCheckIns || [],
    tracks: result?.tracks || [],
    modules: result?.modules || [],
    completions: result?.completions || [],
    activeTrackProgress: result?.activeTrackProgress || null,
    hasRiskFlag: result?.hasRiskFlag || false,
    recentSpiralCount: spiralResult.count ?? 0,
  };
}

export function useDashboardData() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['dashboard-data', user?.id],
    queryFn: () => fetchDashboardData(user!.id),
    enabled: !!user?.id,
    // Keep data considered fresh for 5 minutes so plain back-navigation
    // (dashboard → feature → back) shows the cached view instantly.
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: true,
    // Do NOT refetch every time Dashboard mounts — that caused the
    // "Today's Focus reloads on return" flash.
    refetchOnMount: false,
  });
}

// Helper functions for derived data
export function calculateTodayCheckedIn(checkIns: CheckIn[]): boolean {
  const today = new Date().toDateString();
  return checkIns.some(c => new Date(c.created_at).toDateString() === today);
}

// Return the most-recent check in regardless of array order. The RPC returns
// rows ordered newest-first, but we sort defensively so callers can't be
// tripped up by a stale assumption.
export function getLatestCheckIn<T extends { created_at: string }>(checkIns: T[]): T | null {
  if (!checkIns.length) return null;
  let latest = checkIns[0];
  for (const c of checkIns) {
    if (new Date(c.created_at).getTime() > new Date(latest.created_at).getTime()) latest = c;
  }
  return latest;
}

// Today's check in, by local calendar day.
export function getTodayCheckIn<T extends { created_at: string }>(checkIns: T[]): T | null {
  const today = new Date().toDateString();
  return checkIns.find(c => new Date(c.created_at).toDateString() === today) ?? null;
}

export function calculateLastCheckInDaysAgo(checkIns: CheckIn[], todayCheckedIn: boolean): number | null {
  if (checkIns.length === 0 || todayCheckedIn) return null;
  const latest = getLatestCheckIn(checkIns);
  if (!latest) return null;
  return Math.floor(
    (Date.now() - new Date(latest.created_at).getTime()) / (1000 * 60 * 60 * 24)
  );
}

export function calculateWeeklyModuleStats(completions: Completion[]): {
  thisWeek: number;
  lastWeek: number;
} {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const fourteenDaysAgo = new Date();
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  const thisWeek = completions.filter(c =>
    c.completed_at && new Date(c.completed_at) >= sevenDaysAgo
  ).length;

  const lastWeek = completions.filter(c =>
    c.completed_at &&
    new Date(c.completed_at) >= fourteenDaysAgo &&
    new Date(c.completed_at) < sevenDaysAgo
  ).length;

  return { thisWeek, lastWeek };
}
