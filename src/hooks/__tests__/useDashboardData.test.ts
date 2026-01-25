import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@/test/test-utils";
import { mockSupabaseClient } from "@/test/mocks/supabase";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: mockSupabaseClient,
}));

// Mock useAuth
const mockUseAuth = vi.fn();
vi.mock("@/lib/auth", () => ({
  useAuth: () => mockUseAuth(),
}));

import { 
  useDashboardData, 
  calculateTodayCheckedIn, 
  calculateLastCheckInDaysAgo,
  calculateWeeklyModuleStats 
} from "@/hooks/useDashboardData";

describe("useDashboardData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id" },
    });

    // Mock RPC call
    mockSupabaseClient.rpc = vi.fn().mockResolvedValue({
      data: {
        checkIns: [],
        previousWeekCheckIns: [],
        tracks: [],
        modules: [],
        completions: [],
        activeTrackProgress: null,
        hasRiskFlag: false,
      },
      error: null,
    });
  });

  it("fetches dashboard data on mount", async () => {
    renderHook(() => useDashboardData());

    await waitFor(() => {
      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith("get_dashboard_data", {
        p_user_id: "test-user-id",
      });
    });
  });

  it("does not fetch when user is not authenticated", async () => {
    mockUseAuth.mockReturnValue({ user: null });

    renderHook(() => useDashboardData());

    await waitFor(() => {
      expect(mockSupabaseClient.rpc).not.toHaveBeenCalled();
    });
  });

  it("returns loading state initially", () => {
    const { result } = renderHook(() => useDashboardData());

    expect(result.current.isLoading).toBe(true);
  });
});

describe("calculateTodayCheckedIn", () => {
  it("returns true when check-in exists for today", () => {
    const today = new Date().toISOString();
    const checkIns = [{ id: "1", created_at: today, mood_int: 5, stress_int: 3 }];

    expect(calculateTodayCheckedIn(checkIns)).toBe(true);
  });

  it("returns false when no check-ins exist", () => {
    expect(calculateTodayCheckedIn([])).toBe(false);
  });

  it("returns false when check-ins are from previous days", () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const checkIns = [{ id: "1", created_at: yesterday, mood_int: 5, stress_int: 3 }];

    expect(calculateTodayCheckedIn(checkIns)).toBe(false);
  });
});

describe("calculateLastCheckInDaysAgo", () => {
  it("returns null when today was checked in", () => {
    const today = new Date().toISOString();
    const checkIns = [{ id: "1", created_at: today, mood_int: 5, stress_int: 3 }];

    expect(calculateLastCheckInDaysAgo(checkIns, true)).toBeNull();
  });

  it("returns null when no check-ins exist", () => {
    expect(calculateLastCheckInDaysAgo([], false)).toBeNull();
  });

  it("returns correct number of days since last check-in", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const checkIns = [{ id: "1", created_at: threeDaysAgo, mood_int: 5, stress_int: 3 }];

    const result = calculateLastCheckInDaysAgo(checkIns, false);
    expect(result).toBeGreaterThanOrEqual(2);
    expect(result).toBeLessThanOrEqual(4);
  });
});

describe("calculateWeeklyModuleStats", () => {
  it("returns zero for both weeks when no completions", () => {
    const result = calculateWeeklyModuleStats([]);

    expect(result.thisWeek).toBe(0);
    expect(result.lastWeek).toBe(0);
  });

  it("counts this week completions correctly", () => {
    const today = new Date().toISOString();
    const completions = [
      { module_id: "1", completed_at: today },
      { module_id: "2", completed_at: today },
    ];

    const result = calculateWeeklyModuleStats(completions);

    expect(result.thisWeek).toBe(2);
  });

  it("counts last week completions correctly", () => {
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    const completions = [
      { module_id: "1", completed_at: tenDaysAgo },
    ];

    const result = calculateWeeklyModuleStats(completions);

    expect(result.lastWeek).toBe(1);
    expect(result.thisWeek).toBe(0);
  });

  it("handles completions without completed_at", () => {
    const completions = [
      { module_id: "1", completed_at: null },
    ];

    const result = calculateWeeklyModuleStats(completions);

    expect(result.thisWeek).toBe(0);
    expect(result.lastWeek).toBe(0);
  });
});
