import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@/test/test-utils";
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

// Mock useToast
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

// Mock usePageMeta
vi.mock("@/hooks/usePageMeta", () => ({
  usePageMeta: vi.fn(),
}));

// Mock PAGE_META
vi.mock("@/config/pageMeta", () => ({
  PAGE_META: {
    profile: { title: "Profile", description: "Your profile settings" },
  },
}));

import Profile from "@/pages/Profile";

describe("Profile Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "test@example.com" },
      profile: {
        id: "test-user-id",
        email: "test@example.com",
        nickname: "TestUser",
        country: "United States",
        timezone: "America/New_York",
        onboarding_goals: ["anxiety", "stress"],
        created_at: "2024-01-01",
      },
      userRole: "user",
      loading: false,
      refreshProfile: vi.fn().mockResolvedValue(undefined),
    });

    // Mock preferences fetch
    mockSupabaseClient.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: {
          theme: "system",
          checkin_reminder_enabled: true,
          email_circle_reminders: true,
          email_weekly_summary: true,
          email_progress_milestones: true,
          default_capacity_level: "moderate",
        },
        error: null,
      }),
    });
  });

  it("renders settings page title", async () => {
    render(<Profile />, { initialEntries: ["/profile"] });

    // "Settings" now also appears as the desktop sidebar's quick-access
    // link (always rendered alongside the page in this jsdom test), so
    // more than one match is expected here — just confirm it's reachable.
    await waitFor(() => {
      expect(screen.getAllByText("Settings").length).toBeGreaterThan(0);
    });
  });

  it("shows loading state when auth is loading", () => {
    mockUseAuth.mockReturnValue({
      user: null,
      profile: null,
      userRole: null,
      loading: true,
      refreshProfile: vi.fn(),
    });

    render(<Profile />, { initialEntries: ["/profile"] });
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("never shows a subscription section to clients (clients are free)", async () => {
    render(<Profile />, { initialEntries: ["/settings"] });

    await waitFor(() => {
      expect(screen.getAllByText("Settings").length).toBeGreaterThan(0);
    });
    expect(screen.queryByText("Subscription")).not.toBeInTheDocument();
    expect(screen.queryByText(/manage your theralink subscription/i)).not.toBeInTheDocument();
  });

  it("autosaves instead of showing a save button", async () => {
    render(<Profile />, { initialEntries: ["/settings"] });

    await waitFor(() => {
      expect(screen.getAllByText("Settings").length).toBeGreaterThan(0);
    });
    expect(screen.queryByRole("button", { name: /save changes/i })).not.toBeInTheDocument();
  });

  it("shows console access for admin users", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "admin-id", email: "admin@example.com" },
      profile: {
        id: "admin-id",
        email: "admin@example.com",
        nickname: "Admin",
        country: "United States",
        timezone: "America/New_York",
        onboarding_goals: [],
        created_at: "2024-01-01",
      },
      userRole: "admin",
      loading: false,
      refreshProfile: vi.fn(),
    });

    render(<Profile />, { initialEntries: ["/settings"] });

    await waitFor(() => {
      expect(screen.getByText("Console Access")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Console Access"));
    await waitFor(() => {
      expect(screen.getAllByRole("link").some((l) => l.getAttribute("href") === "/admin")).toBe(true);
    });
  });

  it("shows therapist portal link for therapists", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "therapist-id", email: "therapist@example.com" },
      profile: {
        id: "therapist-id",
        email: "therapist@example.com",
        nickname: "DrSmith",
        country: "United States",
        timezone: "America/New_York",
        onboarding_goals: [],
        created_at: "2024-01-01",
      },
      userRole: "therapist",
      loading: false,
      refreshProfile: vi.fn(),
    });

    render(<Profile />, { initialEntries: ["/settings"] });

    await waitFor(() => {
      expect(screen.getByText("Console Access")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Console Access"));
    await waitFor(() => {
      expect(screen.getAllByRole("link").some((l) => l.getAttribute("href") === "/therapist")).toBe(true);
    });
  });

  it("shows moderator console link for moderators", async () => {
    mockUseAuth.mockReturnValue({
      user: { id: "mod-id", email: "mod@example.com" },
      profile: {
        id: "mod-id",
        email: "mod@example.com",
        nickname: "Moderator",
        country: "United States",
        timezone: "America/New_York",
        onboarding_goals: [],
        created_at: "2024-01-01",
      },
      userRole: "moderator",
      loading: false,
      refreshProfile: vi.fn(),
    });

    render(<Profile />, { initialEntries: ["/settings"] });

    await waitFor(() => {
      expect(screen.getByText("Console Access")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Console Access"));
    await waitFor(() => {
      expect(screen.getAllByRole("link").some((l) => l.getAttribute("href") === "/moderator")).toBe(true);
    });
  });

  it("displays dashboard link in header", async () => {
    render(<Profile />, { initialEntries: ["/profile"] });

    await waitFor(() => {
      const dashboardLinks = screen.getAllByRole("link");
      const hasDashboardLink = dashboardLinks.some(link => 
        link.getAttribute("href") === "/dashboard"
      );
      expect(hasDashboardLink).toBe(true);
    });
  });
});
