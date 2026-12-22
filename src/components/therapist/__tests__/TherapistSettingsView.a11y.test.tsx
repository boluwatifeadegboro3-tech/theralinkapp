import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, signOut: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { allow_client_messaging: true }, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));
vi.mock("@/components/settings/DiscoverabilitySection", () => ({
  DiscoverabilitySection: () => <div data-testid="discoverability" />,
  prefetchDiscoverability: vi.fn(),
}));
vi.mock("@/components/settings/SecuritySettings", () => ({ SecuritySettings: () => <div data-testid="security" /> }));
vi.mock("@/components/settings/BugReportCard", () => ({ BugReportCard: () => <div data-testid="bug-report" /> }));
vi.mock("../QuietModeCard", () => ({ QuietModeCard: () => <div data-testid="quiet-mode" /> }));
vi.mock("../BoundariesCard", () => ({ BoundariesCard: ({ messagingToggle }: { messagingToggle?: React.ReactNode }) => <div data-testid="boundaries">{messagingToggle}</div> }));
vi.mock("../settings/TherapistNotificationPreferencesCard", () => ({
  TherapistNotificationPreferencesCard: () => <div data-testid="notif-prefs" />,
}));
vi.mock("../settings/TherapistDataExportCard", () => ({ TherapistDataExportCard: () => <div data-testid="data-export" /> }));
vi.mock("../settings/TherapistIntegrationsCard", () => ({ TherapistIntegrationsCard: () => <div data-testid="integrations" /> }));
vi.mock("../settings/CalendarFeedCard", () => ({ CalendarFeedCard: () => <div data-testid="calendar-feed" /> }));
vi.mock("../settings/CardPaymentsCard", () => ({ CardPaymentsCard: () => <div data-testid="card-payments" /> }));
vi.mock("../settings/TherapistHelpSupportCard", () => ({ TherapistHelpSupportCard: () => <div data-testid="help-support" /> }));
vi.mock("../settings/TherapistDeleteAccountCard", () => ({ TherapistDeleteAccountCard: () => <div data-testid="delete-account" /> }));

import { TherapistSettingsView } from "../TherapistSettingsView";

describe("TherapistSettingsView accessibility", () => {
  it("has no axe violations on the grouped list", async () => {
    const { container } = render(<TherapistSettingsView />);
    expect(screen.getByRole("heading", { name: /your practice/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("opens messaging in a sheet with its real toggle, boundaries and quiet mode, with no axe violations", async () => {
    const { baseElement } = render(<TherapistSettingsView />);
    fireEvent.click(screen.getByRole("button", { name: /messaging/i }));
    expect(await screen.findByTestId("boundaries")).toBeInTheDocument();
    expect(screen.getByTestId("quiet-mode")).toBeInTheDocument();
    expect(screen.getByRole("switch")).toBeInTheDocument();
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it("keeps every existing section reachable", async () => {
    render(<TherapistSettingsView />);
    const sections: [RegExp, string][] = [
      [/public profile/i, "discoverability"], [/^notifications/i, "notif-prefs"], [/calendar and payments/i, "card-payments"],
      [/security/i, "security"], [/data and privacy/i, "data-export"], [/help and support/i, "help-support"],
      [/report a bug/i, "bug-report"], [/delete account/i, "delete-account"],
    ];
    for (const [name, testId] of sections) {
      fireEvent.click(screen.getByRole("button", { name }));
      expect(await screen.findByTestId(testId)).toBeInTheDocument();
      fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    }
  });
});
