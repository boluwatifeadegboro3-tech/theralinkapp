import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// New "Dealing with rejection" need-category: confirms the reframe
// worksheet's conditional steps (the-story / whats-true) don't introduce
// axe violations once real content is showing.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));

import { RejectionReframe } from "../RejectionReframe";

describe("RejectionReframe accessibility", () => {
  it("has no axe violations on the whats-true step", async () => {
    const { container } = render(<RejectionReframe />);

    fireEvent.change(await screen.findByPlaceholderText(/didn't reply to my message/i), {
      target: { value: "They didn't call me back after the interview" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    fireEvent.change(await screen.findByPlaceholderText(/not good enough/i), {
      target: { value: "This means I'll never get hired anywhere" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    await screen.findByPlaceholderText(/doesn't predict every future one/i);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
