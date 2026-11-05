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

import { RelapsePreventionPlan } from "../RelapsePreventionPlan";

describe("RelapsePreventionPlan accessibility", () => {
  it("has no axe violations once a trigger has been added", async () => {
    const { container } = render(<RelapsePreventionPlan />);
    const input = await screen.findByPlaceholderText(/Stress at work/i);
    fireEvent.change(input, { target: { value: "Being alone on a Friday night" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await screen.findByText("Being alone on a Friday night");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
