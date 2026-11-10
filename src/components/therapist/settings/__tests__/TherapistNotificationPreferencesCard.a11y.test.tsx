import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
      upsert: () => Promise.resolve({ data: null, error: null }),
    }),
  },
}));
vi.mock("@/components/settings/EmailAllNotificationsSwitch", () => ({
  EmailAllNotificationsSwitch: () => <div data-testid="email-all-switch" />,
}));

import { TherapistNotificationPreferencesCard } from "../TherapistNotificationPreferencesCard";

describe("TherapistNotificationPreferencesCard accessibility", () => {
  it("has no axe violations once preferences have loaded", async () => {
    const { container } = render(<TherapistNotificationPreferencesCard />);
    await waitFor(() =>
      expect(container.querySelectorAll("[role='switch']").length).toBeGreaterThan(0),
    );
    await waitFor(() =>
      container.querySelectorAll("[role='switch'][disabled]").length === 0
        ? Promise.resolve()
        : Promise.reject(),
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
