import { describe, it, expect, vi, beforeEach } from "vitest";
import { waitFor } from "@/test/test-utils";
import { renderHook as rtlRenderHook } from "@testing-library/react";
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

import { createElement, type ReactNode } from "react";
import { useSubscription } from "@/hooks/useSubscription";
import { SubscriptionProvider } from "@/lib/subscription-context";

const wrapper = ({ children }: { children: ReactNode }) =>
  createElement(SubscriptionProvider, null, children);

// The shared helper sets its own wrapper, so use the library's renderHook here.
const renderWithProvider = () => rtlRenderHook(() => useSubscription(), { wrapper });

describe("useSubscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "test@example.com" },
      session: { access_token: "test-token" },
      userRole: "user",
      profile: null,
    });

    // Mock check-subscription function
    mockSupabaseClient.functions = {
      invoke: vi.fn().mockResolvedValue({
        data: { subscribed: false, tier: "free", subscription_end: null, product_id: null },
        error: null,
      }),
    };

    // Mock auth.getSession
    mockSupabaseClient.auth = {
      ...mockSupabaseClient.auth,
      getSession: vi.fn().mockResolvedValue({
        data: { session: { access_token: "test-token" } },
        error: null,
      }),
    };

    // Mock referral_rewards and user_roles queries
    mockSupabaseClient.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      neq: vi.fn().mockReturnThis(),
      gt: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    });
  });

  it("returns free tier for non-subscribed users", async () => {
    const { result } = renderWithProvider();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tier).toBe("free");
    // Clients are entirely free, so every feature stays unlocked.
    expect(result.current.isPremium).toBe(true);
  });

  it("returns premium status for subscribed users", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: { subscribed: true, tier: "premium", subscription_end: "2025-12-31", product_id: "prod_123" },
      error: null,
    });

    const { result } = renderWithProvider();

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
      profile: null,
    });

    const { result } = renderWithProvider();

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
      profile: null,
    });

    const { result } = renderWithProvider();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.tier).toBe("free");
    expect(result.current.subscribed).toBe(false);
  });

  it("handles subscription check errors gracefully", async () => {
    mockSupabaseClient.functions.invoke.mockResolvedValue({
      data: null,
      error: new Error("Network error"),
    });

    const { result } = renderWithProvider();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // A failed check quietly falls back to the free tier without blocking the person.
    expect(result.current.error).toBeNull();
    expect(result.current.tier).toBe("free");
  });

  it("bonus days do NOT grant a paid tier", async () => {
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
      in: vi.fn().mockReturnThis(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: { premium_days: 7, expires_at: futureDate },
        error: null,
      }),
    });

    const { result } = renderWithProvider();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Bonus days never turn into a paid tier
    expect(result.current.subscribed).toBe(false);
    expect(result.current.tier).toBe("free");
  });
});
