import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "client-1" }));
const invoke = vi.hoisted(() => vi.fn(() => Promise.resolve({ data: { url: "https://checkout.stripe.com/x" }, error: null })));
const rpc = vi.hoisted(() => vi.fn());
const role = vi.hoisted(() => ({ value: "client" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, userRole: role.value }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc,
    functions: { invoke },
    from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ gt: () => ({ order: () => Promise.resolve({
      data: [{ id: "p1", slot_1: new Date(Date.now() + 86400000).toISOString(), slot_2: null, slot_3: null,
        duration_minutes: 50, message: null, status: "pending", created_at: new Date().toISOString(),
        therapist_client_id: "tc-1", session_fee: 60, fee_currency: "gbp" }], error: null }) }) }) }) }) }),
  },
}));

import { SessionSlotPicker } from "../SessionSlotPicker";

describe("SessionSlotPicker paid booking", () => {
  it("requires payment to book a time that has a fee, never accepting it directly", async () => {
    const assign = vi.fn();
    Object.defineProperty(window, "location", { value: { ...window.location, assign, origin: "https://theralinkapp.me" }, writable: true });
    render(<SessionSlotPicker therapistClientId="tc-1" therapistName="Dr. Smith" />);
    fireEvent.click(await screen.findByRole("button", { name: /pay & book/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith("book-paid-session", expect.objectContaining({ body: expect.objectContaining({ action: "checkout", proposal_id: "p1", slot_index: 1 }) })));
    expect(rpc).not.toHaveBeenCalled();
    expect(assign).toHaveBeenCalledWith("https://checkout.stripe.com/x");
  });

  it("lets an admin account book a time with a fee without paying", async () => {
    role.value = "admin";
    invoke.mockClear();
    rpc.mockResolvedValue({ data: null, error: null });
    render(<SessionSlotPicker therapistClientId="tc-1" therapistName="Dr. Smith" />);
    await screen.findByText(/50 min/);
    expect(screen.queryByRole("button", { name: /pay & book/i })).toBeNull();
    expect(screen.queryByText(/pay to confirm/i)).toBeNull();
    fireEvent.click(screen.getAllByRole("button")[0]);
    await waitFor(() => expect(rpc).toHaveBeenCalledWith("accept_session_slot_proposal", { p_proposal_id: "p1", p_slot_index: 1 }));
    expect(invoke).not.toHaveBeenCalledWith("book-paid-session", expect.anything());
    role.value = "client";
  });
});
