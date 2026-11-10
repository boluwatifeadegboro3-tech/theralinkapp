import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: [
          { id: "r1", rating: 5, review_text: "Wonderful, compassionate therapist.", created_at: new Date().toISOString(), reviewer_nickname: "Jordan" },
          { id: "r2", rating: 4, review_text: null, created_at: new Date().toISOString(), reviewer_nickname: null },
        ],
        error: null,
      }),
  },
}));

import { TherapistReviews } from "../TherapistReviews";

describe("TherapistReviews accessibility", () => {
  it("has no axe violations with reviews (including an anonymous one) loaded", async () => {
    const { container, getByText } = render(<TherapistReviews therapistId="t1" />);
    await waitFor(() => expect(getByText(/wonderful, compassionate therapist/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
