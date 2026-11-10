import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: {
      invoke: vi.fn().mockResolvedValue({
        data: {
          review: {
            recommendation: "request_changes",
            summary: "Mostly complete, a couple of gaps.",
            concerns: ["Missing a reference check"],
            strengths: ["Strong clinical background"],
            questions_for_applicant: ["Can you clarify your supervision hours?"],
          },
        },
        error: null,
      }),
    },
  },
}));

import { ApplicationReviewPanel } from "../ApplicationReviewPanel";

describe("ApplicationReviewPanel accessibility", () => {
  it("has no axe violations once the AI review result is showing", async () => {
    const checks = [
      { id: "c1", milestone: 1, label: "Resume uploaded", required: true, passed: true },
      { id: "c2", milestone: 1, label: "License verified", required: true, passed: false },
      { id: "c3", milestone: 2, label: "Background check", required: false, passed: false },
    ];

    const { container } = render(
      <ApplicationReviewPanel applicationId="app-1" checks={checks as any} />
    );

    fireEvent.click(screen.getByRole("button", { name: /check this application/i }));
    await waitFor(() => expect(screen.getByText(/mostly complete/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
