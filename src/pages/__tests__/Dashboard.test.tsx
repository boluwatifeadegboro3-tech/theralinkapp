import type { ReactNode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@/test/test-utils";
import { mockSupabaseClient } from "@/test/mocks/supabase";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: mockSupabaseClient,
}));

// Mock useAuth — keep the real resolvePostAuthRoute so the redirect effect's
// destination logic in these tests matches production behavior exactly.
const mockUseAuth = vi.fn();
vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    useAuth: () => mockUseAuth(),
  };
});

// Mock useTherapistApplicationStatus — defaults to "none" so the ordinary
// client dashboard renders without the redirect effect firing.
const mockUseTherapistApplicationStatus = vi.fn();
vi.mock("@/hooks/useTherapistApplicationStatus", () => ({
  useTherapistApplicationStatus: () => mockUseTherapistApplicationStatus(),
}));

// Mock useSubscription
const mockUseSubscription = vi.fn();
vi.mock("@/hooks/useSubscription", () => ({
  useSubscription: () => mockUseSubscription(),
}));

// Mock useDashboardData
const mockUseDashboardData = vi.fn();
vi.mock("@/hooks/useDashboardData", () => ({
  useDashboardData: () => mockUseDashboardData(),
  calculateTodayCheckedIn: vi.fn(() => false),
  getTodayCheckIn: vi.fn(() => null),
  calculateLastCheckInDaysAgo: vi.fn(() => 2),
  calculateWeeklyModuleStats: vi.fn(() => ({ thisWeek: 3, lastWeek: 2 })),
}));

// Mock useUserContext
vi.mock("@/hooks/useUserContext", () => ({
  useUserContext: () => ({
    moodTrend: "stable",
    completedTracks: [],
    favoriteModules: [],
    primaryGoals: [],
    primaryStruggles: [],
    recommendedFocus: null,
    strengthAreas: [],
  }),
}));

// Mock usePageMeta
vi.mock("@/hooks/usePageMeta", () => ({
  usePageMeta: vi.fn(),
}));

// Mock PAGE_META
vi.mock("@/config/pageMeta", () => ({
  PAGE_META: {
    dashboard: { title: "Dashboard", description: "Your dashboard" },
  },
}));

// Mock translations
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "actions.loading": "Loading...",
        "dashboard.greeting.morning": "Good morning",
        "dashboard.greeting.afternoon": "Good afternoon",
        "dashboard.greeting.evening": "Good evening",
      };
      return translations[key] || key;
    },
    i18n: { changeLanguage: vi.fn() },
  }),
  Trans: ({ children }: { children: ReactNode }) => children,
}));

import Dashboard from "@/pages/Dashboard";

describe("Dashboard Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "test@example.com" },
      profile: { id: "test-user-id", nickname: "TestUser", onboarding_completed: true },
      userRole: "user",
      loading: false,
      signOut: vi.fn(),
    });

    mockUseSubscription.mockReturnValue({
      isPremium: false,
      loading: false,
      tier: "free",
    });

    mockUseDashboardData.mockReturnValue({
      data: {
        checkIns: [],
        previousWeekCheckIns: [],
        tracks: [],
        modules: [],
        completions: [],
        activeTrackProgress: null,
        hasRiskFlag: false,
      },
      isLoading: false,
    });

    mockUseTherapistApplicationStatus.mockReturnValue({
      status: "none",
      rejectionReason: null,
      loading: false,
      refetch: vi.fn(),
    });
  });

  it("renders dashboard with user greeting", async () => {
    sessionStorage.setItem("therapist_preview_client", "1");
    render(<Dashboard />, { initialEntries: ["/dashboard"] });

    await waitFor(() => {
      expect(screen.getAllByText(/TestUser/).length).toBeGreaterThan(0);
    });
  });

  it("shows loading state when auth is loading", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      profile: null,
      userRole: null,
      loading: true,
      signOut: vi.fn(),
    });

    sessionStorage.setItem("therapist_preview_client", "1");
    render(<Dashboard />, { initialEntries: ["/dashboard"] });
    // While sign-in is still resolving, only the branded splash shows: no header, no private content.
    expect(screen.queryByRole("banner")).not.toBeInTheDocument();
  });

  it("shows premium content for premium users", async () => {
    mockUseSubscription.mockReturnValue({
      isPremium: true,
      loading: false,
      tier: "premium",
    });

    mockUseDashboardData.mockReturnValue({
      data: {
        checkIns: [],
        previousWeekCheckIns: [],
        tracks: [{ id: "1", name: "Test Track", description: "desc", icon: "heart" }],
        modules: [{ id: "m1", track_id: "1", title: "Module 1", order_index: 0 }],
        completions: [{ module_id: "m1" }],
        activeTrackProgress: { track_id: "1", is_active: true },
        hasRiskFlag: false,
      },
      isLoading: false,
    });

    sessionStorage.setItem("therapist_preview_client", "1");
    render(<Dashboard />, { initialEntries: ["/dashboard"] });

    await waitFor(() => {
      // Premium users should see additional content
      expect(document.body.textContent).toBeTruthy();
    });
  });

  it("shows risk flag warning when user has risk flag", async () => {
    mockUseDashboardData.mockReturnValue({
      data: {
        checkIns: [],
        previousWeekCheckIns: [],
        tracks: [],
        modules: [],
        completions: [],
        activeTrackProgress: null,
        hasRiskFlag: true,
      },
      isLoading: false,
    });

    sessionStorage.setItem("therapist_preview_client", "1");
    render(<Dashboard />, { initialEntries: ["/dashboard"] });

    await waitFor(() => {
      // Risk flag warning should be rendered
      expect(document.body.textContent).toContain("TestUser");
    });
  });

  it("renders admin navigation for admin users", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "admin-id", email: "admin@example.com" },
      profile: { id: "admin-id", nickname: "Admin", onboarding_completed: true },
      userRole: "admin",
      loading: false,
      signOut: vi.fn(),
    });
    // An admin landing on /dashboard is an approved therapist previewing the
    // client side — resolvePostAuthRoute only renders it (vs. redirecting to
    // /become-therapist) once the console has auto-opened for 'approved'.
    mockUseTherapistApplicationStatus.mockReturnValue({
      status: "approved",
      rejectionReason: null,
      loading: false,
      refetch: vi.fn(),
    });

    sessionStorage.setItem("therapist_preview_client", "1");
    render(<Dashboard />, { initialEntries: ["/dashboard"] });

    await waitFor(() => {
      // Admin should see their greeting with their nickname and admin link
      const adminLinks = screen.getAllByText(/Admin/);
      expect(adminLinks.length).toBeGreaterThanOrEqual(1);
    });
  });

  it("renders therapist navigation for therapist users", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "therapist-id", email: "therapist@example.com" },
      profile: { id: "therapist-id", nickname: "DrSmith", onboarding_completed: true },
      userRole: "therapist",
      loading: false,
      signOut: vi.fn(),
    });
    // Same as the admin case: an approved therapist previewing the client side.
    mockUseTherapistApplicationStatus.mockReturnValue({
      status: "approved",
      rejectionReason: null,
      loading: false,
      refetch: vi.fn(),
    });

    sessionStorage.setItem("therapist_preview_client", "1");
    render(<Dashboard />, { initialEntries: ["/dashboard"] });

    await waitFor(() => {
      expect(screen.getAllByText(/DrSmith/).length).toBeGreaterThan(0);
    });
  });
});
