import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen, waitFor } from "@/test/test-utils";

const db = vi.hoisted(() => ({ upsert: vi.fn(), fails: false }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({
    select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: {
      presenting_concerns: "Evening worry", goals: "", approach: "", between_sessions: "Worry Tree",
      review_date: "2026-12-20", shared_with_client: true }, error: null }) }) }) }),
    upsert: (row: unknown) => { db.upsert(row); return Promise.resolve({ error: db.fails ? { message: "down" } : null }); },
  }) },
}));
vi.mock("../PlanGoals", () => ({ PlanGoals: () => <div data-testid="plan-goals" /> }));
import { TreatmentPlanEditor } from "../TreatmentPlanEditor";

const show = (onDirtyChange?: (dirty: boolean) => void) =>
  render(<TreatmentPlanEditor therapistId="t1" clientId="c1" clientName="Sam" onDirtyChange={onDirtyChange} />);

describe("TreatmentPlanEditor", () => {
  beforeEach(() => { db.upsert.mockClear(); db.fails = false; });

  it("reads first, and saves only the part that was written, with no axe violations", async () => {
    const dirty = vi.fn();
    const { container } = show(dirty);
    expect(await screen.findByText("Evening worry")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText(/^(20 Dec|Dec 20,) 2026$/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: /^Approach/ }));
    expect(dirty).toHaveBeenLastCalledWith(false);
    fireEvent.change(screen.getByLabelText("Approach"), { target: { value: "CBT for worry" } });
    expect(dirty).toHaveBeenLastCalledWith(true);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
    expect(screen.getByText("CBT for worry")).toBeInTheDocument();
    expect(db.upsert).toHaveBeenCalledWith({ therapist_user_id: "t1", client_user_id: "c1", approach: "CBT for worry" });
    expect(dirty).toHaveBeenLastCalledWith(false);
  });

  it("keeps the words on screen when saving fails, and Cancel puts back what is stored", async () => {
    db.fails = true;
    show();
    fireEvent.click(await screen.findByRole("button", { name: /What we are working on/ }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Something new" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeEnabled());
    expect(screen.getByDisplayValue("Something new")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Evening worry")).toBeInTheDocument();
  });

  it("puts sharing back when the change did not reach the server", async () => {
    db.fails = true;
    show();
    const share = await screen.findByRole("switch", { name: /share with sam/i });
    expect(share).toBeChecked();
    fireEvent.click(share);
    await waitFor(() => expect(db.upsert).toHaveBeenCalledWith({ therapist_user_id: "t1", client_user_id: "c1", shared_with_client: false }));
    await waitFor(() => expect(share).toBeChecked());
  });
});
