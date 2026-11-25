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
vi.mock("../BoundariesCard", () => ({ BoundariesCard: () => <div data-testid="boundaries" /> }));
vi.mock("../settings/TherapistNotificationPreferencesCard", () => ({
  TherapistNotificationPreferencesCard: () => <div data-testid="notif-prefs" />,
}));
vi.mock("../settings/TherapistDataExportCard", () => ({ TherapistDataExportCard: () => <div data-testid="data-export" /> }));
vi.mock("../settings/TherapistIntegrationsCard", () => ({ TherapistIntegrationsCard: () => <div data-testid="integrations" /> }));
vi.mock("../settings/CardPaymentsCard", () => ({ CardPaymentsCard: () => <div data-testid="card-payments" /> }));
vi.mock("../settings/TherapistHelpSupportCard", () => ({ TherapistHelpSupportCard: () => <div data-testid="help-support" /> }));
vi.mock("../settings/TherapistDeleteAccountCard", () => ({ TherapistDeleteAccountCard: () => <div data-testid="delete-account" /> }));

import { TherapistSettingsView } from "../TherapistSettingsView";

describe("TherapistSettingsView accessibility", () => {
  it("has no axe violations with the messaging section expanded (its real toggle showing)", async () => {
    const { container } = render(<TherapistSettingsView />);
    fireEvent.click(screen.getByRole("button", { name: /messaging/i }));
    expect(await screen.findByTestId("boundaries")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
