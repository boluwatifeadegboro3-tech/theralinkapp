import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@/test/test-utils";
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

import { useAchievements } from "@/hooks/useAchievements";

const mockAchievements = [
  { id: "ach-1", name: "First Step", description: "Complete your first check-in", icon: "check", category: "checkin", requirement_type: "checkin_count", requirement_value: 1 },
  { id: "ach-2", name: "Week Warrior", description: "7-day check-in streak", icon: "flame", category: "streak", requirement_type: "checkin_streak", requirement_value: 7 },
  { id: "ach-3", name: "Module Master", description: "Complete 10 modules", icon: "book", category: "learning", requirement_type: "module_count", requirement_value: 10 },
];

describe("useAchievements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // The server confirms each grant; default to "requirement met".
    mockSupabaseClient.rpc.mockResolvedValue({ data: true, error: null });
    
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id" },
    });

    // Mock achievements and user_achievements queries
    mockSupabaseClient.from.mockImplementation((table: string) => {
      if (table === "achievements") {
        return {
          select: vi.fn().mockResolvedValue({ data: mockAchievements, error: null }),
        };
      }
      if (table === "user_achievements") {
        return {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockResolvedValue({ data: [], error: null }),
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      return {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ data: [], error: null }),
      };
    });
  });

  it("fetches achievements on mount", async () => {
    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.achievements.length).toBe(3);
  });

  it("does not fetch when user is not authenticated", async () => {
    mockUseAuth.mockReturnValue({ user: null });

    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
    });
  });

  it("correctly identifies unlocked achievements", async () => {
    // User has unlocked first achievement
    mockSupabaseClient.from.mockImplementation((table: string) => {
      if (table === "achievements") {
        return {
          select: vi.fn().mockResolvedValue({ data: mockAchievements, error: null }),
        };
      }
      if (table === "user_achievements") {
        return {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockResolvedValue({ 
            data: [{ id: "ua-1", achievement_id: "ach-1", unlocked_at: new Date().toISOString() }], 
            error: null 
          }),
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      return {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ data: [], error: null }),
      };
    });

    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isUnlocked("ach-1")).toBe(true);
    expect(result.current.isUnlocked("ach-2")).toBe(false);
  });

  it("can unlock an achievement", async () => {
    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      const success = await result.current.unlockAchievement("ach-1");
      expect(success).toBe(true);
    });

    expect(result.current.newlyUnlocked).not.toBeNull();
  });

  it("does not unlock when the server rejects the grant", async () => {
    mockSupabaseClient.rpc.mockResolvedValue({ data: false, error: null });
    const { result } = renderHook(() => useAchievements());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(async () => {
      expect(await result.current.unlockAchievement("ach-1")).toBe(false);
    });
    expect(result.current.newlyUnlocked).toBeNull();
  });

  it("does not unlock already unlocked achievements", async () => {
    mockSupabaseClient.from.mockImplementation((table: string) => {
      if (table === "achievements") {
        return {
          select: vi.fn().mockResolvedValue({ data: mockAchievements, error: null }),
        };
      }
      if (table === "user_achievements") {
        return {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockResolvedValue({ 
            data: [{ id: "ua-1", achievement_id: "ach-1", unlocked_at: new Date().toISOString() }], 
            error: null 
          }),
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      return {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ data: [], error: null }),
      };
    });

    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      const success = await result.current.unlockAchievement("ach-1");
      expect(success).toBe(false);
    });
  });

  it("dismisses newly unlocked achievement", async () => {
    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.unlockAchievement("ach-1");
    });

    expect(result.current.newlyUnlocked).not.toBeNull();

    act(() => {
      result.current.dismissNewlyUnlocked();
    });

    expect(result.current.newlyUnlocked).toBeNull();
  });

  it("checks and unlocks achievements based on stats", async () => {
    const { result } = renderHook(() => useAchievements());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    await act(async () => {
      await result.current.checkAndUnlockAchievements({ checkinCount: 1 });
    });

    // Should unlock the "First Step" achievement (requires 1 check-in)
    expect(result.current.newlyUnlocked?.name).toBe("First Step");
  });
});
