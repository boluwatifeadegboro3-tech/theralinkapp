import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen } from "@/test/test-utils";

// No saved plan yet; the client's intake has concerns and goals.
const chain = (result: unknown) => {
  const c: Record<string, unknown> = {};
  for (const k of ["select", "eq", "order", "limit"]) c[k] = () => c;
  c.maybeSingle = () => Promise.resolve({ data: result, error: null });
  return c;
};
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => chain(table === "client_intake_forms"
      ? { presenting_concerns: "Freezing at work when asked to speak", goals_for_therapy: "Speak up in meetings" }
      : null),
  },
}));
vi.mock("../PlanGoals", () => ({ PlanGoals: () => <div data-testid="plan-goals" /> }));
import { TreatmentPlanEditor } from "../TreatmentPlanEditor";

describe("Treatment plan from intake", () => {
  it("offers the intake as a draft, fills the plan only when chosen, with no axe violations", async () => {
    const { container } = render(<TreatmentPlanEditor therapistId="t1" clientId="c1" clientName="Jordan" />);
    expect(await screen.findByText("Start from their intake?")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("Freezing at work when asked to speak")).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Use and edit" }));
    expect(screen.getByDisplayValue("Freezing at work when asked to speak")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Speak up in meetings")).toBeInTheDocument();
    expect(screen.queryByText("Start from their intake?")).toBeNull();
  });
});
