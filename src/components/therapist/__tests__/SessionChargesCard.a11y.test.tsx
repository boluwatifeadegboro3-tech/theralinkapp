import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () => ({
              limit: () =>
                Promise.resolve({
                  data: [
                    { id: "ch1", session_date: new Date().toISOString(), amount: 120, currency: "usd", cpt_code: "90834", diagnosis_code: null, paid_status: "paid" },
                  ],
                  error: null,
                }),
            }),
          }),
        }),
      }),
      insert: () => Promise.resolve({ data: null, error: null }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { SessionChargesCard } from "../SessionChargesCard";

describe("SessionChargesCard accessibility", () => {
  it("has no axe violations with a logged charge and the log-charge dialog open", async () => {
    const { container } = render(<SessionChargesCard therapistId="t1" clientId="c1" />);
    await waitFor(() => expect(screen.getByText(/90834/)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /log a charge/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
