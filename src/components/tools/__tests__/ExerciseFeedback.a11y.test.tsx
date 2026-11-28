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

  it("keeps a failed answer available for retry", async () => {
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    render(<ExerciseFeedback onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: /^yes$/i }));
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: /^yes$/i })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: /^yes$/i }));
    await screen.findByText(/thanks for letting us know/i);
    expect(onSubmit.mock.calls).toEqual([['yes'], ['yes']]);
  });

  it("saves the original answer before accepting a separate improvement note", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onComment = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
    const { container } = render(<ExerciseFeedback onSubmit={onSubmit} onComment={onComment} />);
    fireEvent.click(screen.getByRole('button', { name: /somewhat/i }));
    const note = await screen.findByRole('textbox');
    fireEvent.change(note, { target: { value: 'A slower pace' } });
    fireEvent.click(screen.getByRole('button', { name: /send note/i }));
    await screen.findByRole('alert');
    expect(note).toHaveValue('A slower pace');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /send note/i }));
    await waitFor(() => expect(screen.queryByRole('textbox')).not.toBeInTheDocument());
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('somewhat');
    expect(onComment.mock.calls).toEqual([['somewhat', 'A slower pace'], ['somewhat', 'A slower pace']]);
  });
});
