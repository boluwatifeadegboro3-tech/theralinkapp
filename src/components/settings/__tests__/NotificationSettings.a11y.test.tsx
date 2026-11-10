import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "user-1" } }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { email_all_notifications: true }, error: null }) }) }),
      upsert: () => Promise.resolve({ error: null }),
    }),
  },
}));

import { NotificationSettings } from "../NotificationSettings";

describe("NotificationSettings accessibility", () => {
  it("has no axe violations with a mix of enabled and disabled preference switches", async () => {
    const { container } = render(
      <NotificationSettings
        preferences={{
          email_circle_reminders: true,
          email_weekly_summary: false,
          email_progress_milestones: true,
          checkin_reminder_enabled: false,
          daily_quote_enabled: true,
          morning_stabilization_enabled: true,
          midday_reset_enabled: false,
          night_intercept_enabled: true,
        }}
        onPreferenceChange={vi.fn()}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
