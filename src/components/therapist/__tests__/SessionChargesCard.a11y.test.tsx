import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const { insert } = vi.hoisted(() => ({ insert: vi.fn(async () => ({ data: null, error: null })) }));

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
                    { id: "ch1", session_date: new Date().toISOString(), amount: 120, currency: "usd", paid_status: "paid", paid_via: "card" },
                    { id: "ch2", session_date: "2026-12-01", amount: 50, currency: "gbp", paid_status: "unpaid", paid_via: null },
                  ],
                  error: null,
                }),
            }),
          }),
        }),
      }),
      insert,
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { SessionChargesCard } from "../SessionChargesCard";

describe("SessionChargesCard accessibility", () => {
  it('logs a payable GBP session against the selected therapist and client', async () => {
    render(<SessionChargesCard therapistId="t1" clientId="c1" />);
    fireEvent.click(screen.getByRole('button', { name: /log a charge/i }));
    fireEvent.change(await screen.findByLabelText(/amount/i), { target: { value: '60' } });
    fireEvent.click(screen.getByRole('button', { name: /^save/i }));
    await waitFor(() => expect(insert).toHaveBeenCalledWith(expect.objectContaining({ therapist_id: 't1', client_id: 'c1', amount: 60, currency: 'gbp', paid_status: 'unpaid', paid_via: null })));
  });
  it("has no axe violations with a logged charge and the log-charge dialog open", async () => {
    const { container } = render(<SessionChargesCard therapistId="t1" clientId="c1" />);
    expect(await screen.findByText(/\b1 December 2026/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /refund/i })).toBeInTheDocument();
    // A card payment is a fact, never a switch.
    expect(screen.queryByRole("button", { name: /card/i })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: /log a charge/i }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
