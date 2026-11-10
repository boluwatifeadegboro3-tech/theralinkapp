import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "user-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/hooks/usePushNotifications", () => ({
  usePushNotifications: () => ({ isSupported: true, permission: "granted", subscribe: vi.fn(), unsubscribe: vi.fn(), loading: false }),
}));
vi.mock("@/hooks/usePushPreferences", async () => {
  const actual = await vi.importActual<typeof import("@/hooks/usePushPreferences")>("@/hooks/usePushPreferences");
  return {
    ...actual,
    usePushPreferences: () => ({
      prefs: { push_enabled: false, push_daily_reminder: true, push_reminder_hour: 9, push_weekly_progress: true, push_goal_reminders: true },
      loading: false,
      update: vi.fn(),
    }),
  };
});
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () =>
            Promise.resolve({
              data: {
                email_circle_reminders: true,
                email_weekly_summary: false,
                email_progress_milestones: true,
                checkin_reminder_enabled: true,
                daily_quote_enabled: false,
                morning_stabilization_enabled: true,
                midday_reset_enabled: false,
                night_intercept_enabled: true,
                reminder_time: "09:30:00",
                timezone: "Europe/London",
              },
              error: null,
            }),
        }),
      }),
      upsert: () => Promise.resolve({ error: null }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
  },
}));

import NotificationSettingsPage from "../NotificationSettingsPage";

describe("NotificationSettingsPage accessibility", () => {
  it("has no axe violations once real preferences have loaded (not the loading spinner)", async () => {
    const { container } = render(<NotificationSettingsPage />);

    await waitFor(() => expect(screen.getByText(/reminders/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
