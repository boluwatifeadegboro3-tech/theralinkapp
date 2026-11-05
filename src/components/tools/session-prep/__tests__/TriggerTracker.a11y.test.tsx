import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }),
      }),
      delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { TriggerTracker } from "../TriggerTracker";

describe("TriggerTracker accessibility", () => {
  it("has no axe violations with the log-a-trigger form open and filled in", async () => {
    const { container } = render(<TriggerTracker />);
    fireEvent.click(await screen.findByRole("button", { name: /Log a trigger/i }));

    fireEvent.change(screen.getByPlaceholderText(/critical feedback/i), {
      target: { value: "My manager gave critical feedback in front of the team" },
    });
    fireEvent.click(screen.getByText("Anxious"));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
