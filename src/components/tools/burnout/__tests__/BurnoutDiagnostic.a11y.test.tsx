import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }),
      insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }),
    }),
  },
}));

import { BurnoutDiagnostic } from "../BurnoutDiagnostic";

describe("BurnoutDiagnostic accessibility", () => {
  it("has no axe violations once an answer is selected on a question screen", async () => {
    const { container } = render(<BurnoutDiagnostic />);
    fireEvent.click(await screen.findByRole("button", { name: /Start Assessment/i }));

    fireEvent.click(await screen.findByText("Sometimes"));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
