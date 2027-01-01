import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen } from "@/test/test-utils";

const rows = [
  { id: "g1", title: "Sleep through the night", status: "achieved", progress_note: "Four nights last week", target_date: null, achieved_at: "2030-01-01" },
  { id: "g2", title: "Say no at work once a week", status: "working", progress_note: null, target_date: null, achieved_at: null },
];
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ order: () => Promise.resolve({ data: rows, error: null }) }) }) }) }) },
}));

import { PlanGoals, goalProgress } from "../PlanGoals";

describe("plan goals", () => {
  it("counts progress only from goals marked achieved", () => {
    expect(goalProgress([{ status: "achieved" }, { status: "working" }, { status: "paused" }])).toEqual({ achieved: 1, total: 3 });
    expect(goalProgress([])).toEqual({ achieved: 0, total: 0 });
  });

  it("lets the therapist track goals with no accessibility violations", async () => {
    const { container } = render(<PlanGoals therapistId="t1" clientId="c1" />);
    expect(await screen.findByText("1 of 2 achieved")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Achieved: Sleep through the night" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("button", { name: /remove goal/i })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Sleep through the night/ }));
    expect(screen.getByRole("button", { name: /remove goal: sleep through the night/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("shows a shared plan's goals to the client without any controls", async () => {
    render(<PlanGoals therapistId="t1" clientId="c1" readOnly />);
    expect(await screen.findByText("Four nights last week")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByLabelText(/add a goal/i)).toBeNull();
  });
});
