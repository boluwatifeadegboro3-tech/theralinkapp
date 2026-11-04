import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
import { ExerciseFeedback } from "../ExerciseFeedback";

// Toolkit helpfulness feedback for ad-hoc exercises: a non-blocking
// "Was this helpful?" strip, backed by module_feedback extended with a
// tool_type column. Covers both the question state and the post-submit
// "thanks" state, since the conditional branch is where violations hide.
describe("ExerciseFeedback accessibility", () => {
  it("has no axe violations in the question state", async () => {
    const { container } = render(<ExerciseFeedback onSubmit={() => {}} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations after submitting", async () => {
    const { container } = render(<ExerciseFeedback onSubmit={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /yes/i }));
    await waitFor(() => expect(screen.getByText(/thanks for letting us know/i)).toBeInTheDocument());
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("calls onSubmit with the chosen response and then hides the buttons", async () => {
    const onSubmit = vi.fn();
    render(<ExerciseFeedback onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: /somewhat/i }));
    expect(onSubmit).toHaveBeenCalledWith("somewhat");
    await waitFor(() => expect(screen.queryByRole("button", { name: /^yes$/i })).not.toBeInTheDocument());
  });
});
