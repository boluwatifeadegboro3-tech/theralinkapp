import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () =>
          Promise.resolve({
            data: [
              { id: "f1", user_id: "u1", feedback_type: "bug", message: "The button does nothing", page_url: "/dashboard", created_at: new Date().toISOString() },
              { id: "f2", user_id: "u2", feedback_type: "feature", message: "Add dark mode", page_url: null, created_at: new Date().toISOString() },
              { id: "f3", user_id: "u1", feedback_type: "programme_helpful", message: "Programme: Grounding / Day 1 — Did this help? somewhat", page_url: '/tracks', created_at: new Date().toISOString() },
            ],
            error: null,
          }),
      }),
    }),
  },
}));

import { FeedbackTab, matchesFeedbackFilter } from "../FeedbackTab";

describe("FeedbackTab accessibility", () => {
  it("has no axe violations once real feedback items have loaded", async () => {
    const { container } = render(
      <FeedbackTab profiles={[{ id: "u1", email: "u1@example.com" }, { id: "u2", email: "u2@example.com" }]} />
    );

    await waitFor(() => expect(screen.getByText("The button does nothing")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('shows course helpfulness answers in their own searchable group', async () => {
    const { container } = render(<FeedbackTab profiles={[{ id: 'u1', email: 'client@example.com' }]} />);
    await screen.findByText(/Programme: Grounding/);
    fireEvent.click(screen.getByRole('button', { name: 'Helpfulness' }));
    expect(screen.queryByText('The button does nothing')).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Grounding' } });
    expect(screen.getByText(/Did this help\? somewhat/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps improvement notes in helpfulness and other feedback in Other', () => {
    const item = { id: '1', user_id: 'u1', feedback_type: 'tool_helpful_note', message: 'Slower pace', page_url: '/tools', created_at: '' };
    expect(matchesFeedbackFilter(item, 'helpfulness', 'pace', '')).toBe(true);
    expect(matchesFeedbackFilter(item, 'other', '', '')).toBe(false);
    expect(matchesFeedbackFilter({ ...item, feedback_type: 'other' }, 'other', '', '')).toBe(true);
    expect(matchesFeedbackFilter(item, 'helpfulness', 'unrelated', '')).toBe(false);
  });
});
