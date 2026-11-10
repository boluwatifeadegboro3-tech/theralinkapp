import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

const circle = { id: "c1", title: "Anxiety Circle", topic: "Anxiety", day_of_week: 1, start_time: "18:00", circle_label: "A" };
const therapist = { id: "th1", email: "th1@example.com", nickname: "Dr. One" };
const assignment = {
  id: "a1",
  circle_id: "c1",
  therapist_user_id: "th1",
  rate_per_session: 25,
  currency: "GBP",
  status: "active",
  assigned_at: new Date().toISOString(),
  notes: null,
};
const session = {
  id: "s1",
  assignment_id: "a1",
  therapist_user_id: "th1",
  circle_id: "c1",
  session_date: new Date().toISOString(),
  duration_minutes: 60,
  attendee_count: 5,
  rate_applied: 25,
  status: "pending",
  notes: null,
  created_at: new Date().toISOString(),
};
const payout = {
  id: "p1",
  therapist_user_id: "th1",
  period_start: new Date().toISOString(),
  period_end: new Date().toISOString(),
  total_sessions: 4,
  total_amount: 100,
  currency: "GBP",
  status: "pending",
  created_at: new Date().toISOString(),
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "circles") {
        return { select: () => ({ order: () => Promise.resolve({ data: [circle], error: null }) }) };
      }
      if (table === "user_roles") {
        return { select: () => ({ eq: () => Promise.resolve({ data: [{ user_id: "th1" }], error: null }) }) };
      }
      if (table === "profiles") {
        return {
          select: () => ({
            in: () => Promise.resolve({ data: [therapist], error: null }),
            eq: () => ({ single: () => Promise.resolve({ data: therapist, error: null }) }),
          }),
        };
      }
      if (table === "circle_moderator_assignments") {
        return { select: () => ({ order: () => Promise.resolve({ data: [assignment], error: null }) }) };
      }
      if (table === "moderator_sessions") {
        return { select: () => ({ in: () => ({ order: () => Promise.resolve({ data: [session], error: null }) }) }) };
      }
      if (table === "moderator_payouts") {
        return { select: () => ({ order: () => Promise.resolve({ data: [payout], error: null }) }) };
      }
      return { select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) };
    },
    auth: { getUser: () => Promise.resolve({ data: { user: { id: "admin-1" } } }) },
  },
}));

import { ModeratorAssignmentsTab } from "../ModeratorAssignmentsTab";

describe("ModeratorAssignmentsTab accessibility", () => {
  it("has no axe violations across all three tabs with real rows and icon-only action buttons", async () => {
    const { container } = render(<ModeratorAssignmentsTab />);

    // Assignments tab (default): pause/terminate icon-only buttons.
    await screen.findByText("Dr. One");
    expect(await axe(container)).toHaveNoViolations();

    // Sessions tab: approve/reject icon-only buttons on a pending session.
    const sessionsTab = screen.getByRole("tab", { name: /sessions/i });
    fireEvent.mouseDown(sessionsTab, { button: 0 });
    await waitFor(() => expect(sessionsTab).toHaveAttribute("aria-selected", "true"));
    await waitFor(() => expect(screen.getByText((text) => text.includes("60"))).toBeInTheDocument());
    expect(await axe(container)).toHaveNoViolations();

    // Payouts tab: has a plain-text "Mark Paid" button, no icon-only controls.
    const payoutsTab = screen.getByRole("tab", { name: /payouts/i });
    fireEvent.mouseDown(payoutsTab, { button: 0 });
    await waitFor(() => expect(payoutsTab).toHaveAttribute("aria-selected", "true"));
    await waitFor(() => expect(screen.getByText(/mark paid/i)).toBeInTheDocument());
    expect(await axe(container)).toHaveNoViolations();

    // The "assign therapist" dialog, with its selects and fields.
    fireEvent.click(screen.getByRole("button", { name: /assign therapist/i }));
    const dialog = await screen.findByRole("dialog");
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
