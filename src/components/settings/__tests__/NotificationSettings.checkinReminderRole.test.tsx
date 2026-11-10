import { describe, it, expect, vi } from "vitest";
import { render } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "user-1" } }) }));

import { NotificationSettings } from "../NotificationSettings";

const prefs = {
  email_circle_reminders: true,
  email_weekly_summary: false,
  email_progress_milestones: true,
  checkin_reminder_enabled: false,
  daily_quote_enabled: true,
  morning_stabilization_enabled: true,
  midday_reset_enabled: false,
  night_intercept_enabled: true,
};

describe("Daily check-in reminder switch (clients only)", () => {
  it("is offered to clients", () => {
    const { container } = render(<NotificationSettings preferences={prefs} onPreferenceChange={vi.fn()} />);
    expect(container.querySelector("#checkin-reminder")).not.toBeNull();
  });

  it("is not offered to therapists or admins", () => {
    const { container } = render(
      <NotificationSettings preferences={prefs} onPreferenceChange={vi.fn()} showCheckInReminder={false} />
    );
    expect(container.querySelector("#checkin-reminder")).toBeNull();
  });
});
