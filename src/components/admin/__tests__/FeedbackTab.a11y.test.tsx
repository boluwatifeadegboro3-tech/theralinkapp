import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () =>
          Promise.resolve({
            data: [
              { id: "f1", user_id: "u1", feedback_type: "bug", message: "The button does nothing", page_url: "/dashboard", created_at: new Date().toISOString() },
              { id: "f2", user_id: "u2", feedback_type: "feature", message: "Add dark mode", page_url: null, created_at: new Date().toISOString() },
            ],
            error: null,
          }),
      }),
    }),
  },
}));

import { FeedbackTab } from "../FeedbackTab";

describe("FeedbackTab accessibility", () => {
  it("has no axe violations once real feedback items have loaded", async () => {
    const { container } = render(
      <FeedbackTab profiles={[{ id: "u1", email: "u1@example.com" }, { id: "u2", email: "u2@example.com" }]} />
    );

    await waitFor(() => expect(screen.getByText("The button does nothing")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
