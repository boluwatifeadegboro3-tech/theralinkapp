import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/hooks/usePushNotifications", () => ({
  usePushNotifications: () => ({
    isSupported: true,
    permission: "granted",
    subscribe: vi.fn(),
    unsubscribe: vi.fn(),
    loading: false,
  }),
}));
vi.mock("@/hooks/usePushPreferences", async () => {
  const actual = await vi.importActual<typeof import("@/hooks/usePushPreferences")>("@/hooks/usePushPreferences");
  return {
    ...actual,
    usePushPreferences: () => ({
      prefs: {
        push_enabled: true,
        push_daily_reminder: true,
        push_reminder_hour: 9,
        push_weekly_progress: false,
        push_goal_reminders: true,
      },
      loading: false,
      update: vi.fn(),
    }),
  };
});

import { PushNotificationCard } from "../PushNotificationCard";

describe("PushNotificationCard accessibility", () => {
  it("has no axe violations with push enabled, revealing the reminder-time select and sub-preferences", async () => {
    const { container } = render(<PushNotificationCard />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
