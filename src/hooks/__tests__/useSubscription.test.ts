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

import { useSubscription } from "@/hooks/useSubscription";

describe("useSubscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "test@example.com" },
      session: { access_token: "test-token" },
      userRole: "user",
    });

    // Mock check-subscription function
    mockSupabaseClient.functions = {
      invoke: vi.fn().mockResolvedValue({
        data: { subscribed: false, tier: "free", subscription_end: null, product_id: null },
        error: null,
      }),
    };

    // Mock referral_rewards query
    mockSupabaseClient.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      gt: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    });
  });

  it("returns free tier for non-subscribed users", async () => {
    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tier).toBe("free");
    expect(result.current.isPremium).toBe(false);
  });

  it("returns premium status for subscribed users", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: { subscribed: true, tier: "premium", subscription_end: "2025-12-31", product_id: "prod_123" },
      error: null,
    });

    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tier).toBe("premium");
    expect(result.current.isPremium).toBe(true);
  });

  it("returns premium for admin users regardless of subscription", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "admin-id", email: "admin@example.com" },
      session: { access_token: "admin-token" },
      userRole: "admin",
    });

    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.isAdmin).toBe(true);
    });

    expect(result.current.isPremium).toBe(true);
  });

  it("handles users with no session", async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      session: null,
      userRole: null,
    });

    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tier).toBe("free");
    expect(result.current.isPremium).toBe(false);
  });

  it("handles subscription check errors gracefully", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: null,
      error: new Error("Network error"),
    });

    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.tier).toBe("free");
  });

  it("includes bonus days in premium check", async () => {
    // User has no subscription but has referral bonus
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: { subscribed: false, tier: "free", subscription_end: null, product_id: null },
      error: null,
    });

    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    mockSupabaseClient.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      gt: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: { premium_days: 7, expires_at: futureDate },
        error: null,
      }),
    });

    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.bonusDaysRemaining).toBeGreaterThan(0);
    expect(result.current.isPremium).toBe(true);
  });

  it("detects trial status", async () => {
    const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
    
    mockSupabaseClient.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      gt: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: { premium_days: 7, expires_at: futureDate, reward_type: "free_trial" },
        error: null,
      }),
    });

    const { result } = renderHook(() => useSubscription());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isOnTrial).toBe(true);
    expect(result.current.trialDaysRemaining).toBeGreaterThan(0);
  });
});
