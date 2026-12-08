import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: {
    presenting_concerns: "Evening worry", goals: "Sleep by 11", approach: "CBT", between_sessions: "Worry Tree",
    review_date: "2026-12-20", shared_with_client: true }, error: null }) }) }) }) }) },
}));

vi.mock("../PlanGoals", () => ({ PlanGoals: () => <div data-testid="plan-goals" /> }));
import { TreatmentPlanEditor } from "../TreatmentPlanEditor";

describe("TreatmentPlanEditor accessibility", () => {
  it("has no axe violations with a saved plan loaded", async () => {
    const { container } = render(<TreatmentPlanEditor therapistId="t1" clientId="c1" clientName="Sam" />);
    expect(await screen.findByDisplayValue("Evening worry")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /share with sam/i })).toBeChecked();
    expect(await axe(container)).toHaveNoViolations();
  });
});
