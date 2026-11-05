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
    }),
  },
}));

import { CrisisCopingPlan } from "../CrisisCopingPlan";

describe("CrisisCopingPlan accessibility", () => {
  it("has no axe violations once a warning signal has been added", async () => {
    const { container } = render(<CrisisCopingPlan />);
    const input = await screen.findByPlaceholderText(/Difficulty sleeping/i);
    fireEvent.change(input, { target: { value: "Feeling isolated and avoiding calls" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await screen.findByText("Feeling isolated and avoiding calls");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
