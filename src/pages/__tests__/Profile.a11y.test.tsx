import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Profile.tsx doubles as both /profile and /settings (isSettingsPage is
// derived from the pathname). Each settings child below already has its
// own dedicated a11y test (src/components/settings/__tests__), so here
// they're stubbed to keep this test about the page's own composition:
// the collapsible sections, the role-gated Console Access block, and the
// Danger Zone / founder-link branches, on the real /settings path.
const mockUser = vi.hoisted(() => ({ id: "user-1", email: "admin@example.com" }));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    user: mockUser,
    profile: { email: "admin@example.com", nickname: "Admin One", created_at: new Date().toISOString(), life_experiences: [], custom_focus_areas: [] },
    userRole: "admin",
    refreshProfile: vi.fn(),
    loading: false,
    signOut: vi.fn(),
  }),
}));
vi.mock("@/hooks/useSmartBack", () => ({ useSmartBack: () => ({ goBack: vi.fn() }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
      upsert: () => Promise.resolve({ error: null }),
    }),
    functions: { invoke: () => Promise.resolve({ data: { plan: 'free' }, error: null }) },
  },
}));

vi.mock("@/components/settings/ProfileSection", () => ({ ProfileSection: () => <div>ProfileSection stub</div> }));
vi.mock("@/components/settings/LocationSection", () => ({ LocationSection: () => <div>LocationSection stub</div> }));
vi.mock("@/components/settings/NotificationSettings", () => ({ NotificationSettings: () => <div>NotificationSettings stub</div> }));
vi.mock("@/components/settings/AppearanceSettings", () => ({ AppearanceSettings: () => <div>AppearanceSettings stub</div> }));
vi.mock("@/components/settings/PrivacySettings", () => ({ PrivacySettings: () => <div>PrivacySettings stub</div> }));
vi.mock("@/components/settings/SecuritySettings", () => ({ SecuritySettings: () => <div>SecuritySettings stub</div> }));
vi.mock("@/components/settings/DangerZone", () => ({ DangerZone: () => <div>DangerZone stub</div> }));
vi.mock("@/components/settings/ToneSettings", () => ({ ToneSettings: () => <div>ToneSettings stub</div> }));
vi.mock("@/components/settings/AiConsentSettings", () => ({ AiConsentSettings: () => <div>AiConsentSettings stub</div> }));
vi.mock("@/components/settings/ClientDataExportCard", () => ({ ClientDataExportCard: () => <div>ClientDataExportCard stub</div> }));
vi.mock("@/components/settings/LanguageSettings", () => ({ LanguageSettings: () => <div>LanguageSettings stub</div> }));
vi.mock("@/components/settings/NudgeTimeCard", () => ({ NudgeTimeCard: () => <div>NudgeTimeCard stub</div> }));
vi.mock("@/components/settings/ConnectTherapistCard", () => ({ ConnectTherapistCard: () => <div>ConnectTherapistCard stub</div> }));
vi.mock("@/components/achievements/AchievementsList", () => ({ AchievementsList: () => <div>AchievementsList stub</div> }));
vi.mock("@/components/FeedbackButton", () => ({ FeedbackCard: () => <div>FeedbackCard stub</div> }));
vi.mock("@/components/settings/BugReportCard", () => ({ BugReportCard: () => <div>BugReportCard stub</div> }));
vi.mock("@/components/settings/ClientHelpSupportCard", () => ({ ClientHelpSupportCard: () => <div>ClientHelpSupportCard stub</div> }));
vi.mock("@/components/settings/TourReplayCard", () => ({ TourReplayCard: () => <div>TourReplayCard stub</div> }));

import Profile from "../Profile";

// DesktopShell renders both its own ClientSidebar and the mobile nav at
// once in jsdom (no real media query to hide either), which trips an
// unrelated pre-existing landmark-uniqueness violation in the shared
// shell. Scoping to this page's own <main> keeps the check on Profile's
// own markup instead of that shell issue (same approach as Library.a11y).
const mainOf = (container: HTMLElement) => container.querySelector("main")!;

describe("Profile (Settings) accessibility", () => {
  it("has no axe violations on /settings with the grouped list, Console access rows (admin) and an open section sheet", async () => {
    const { container } = render(<Profile />, { initialEntries: ["/settings"] });

    await screen.findByRole("heading", { name: /settings/i, level: 1 });
    expect(screen.getByRole("heading", { level: 2, name: /your app/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /admin console/i })).toHaveAttribute("href", "/admin");
    expect(await axe(mainOf(container))).toHaveNoViolations();

    // Each row opens its section in a sheet with the real controls inside.
    fireEvent.click(screen.getByRole("button", { name: /^security$/i }));
    const sheet = await screen.findByRole("dialog");
    await waitFor(() => expect(screen.getByText("SecuritySettings stub")).toBeVisible());
    expect(await axe(sheet)).toHaveNoViolations();
  });

  it("opens a section straight away from an old #notifications link", async () => {
    render(<Profile />, { initialEntries: ["/settings#notifications"] });
    expect(await screen.findByRole("dialog", { name: /notifications/i })).toBeInTheDocument();
  });
});
