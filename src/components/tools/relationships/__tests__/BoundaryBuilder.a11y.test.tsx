import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added once
// an area and a boundary are filled in doesn't introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) }) }) }) },
}));

import { BoundaryBuilder } from "../BoundaryBuilder";

describe("BoundaryBuilder accessibility", () => {
  it("has no axe violations once the Save-as-Moment button is showing", async () => {
    const { container } = render(<BoundaryBuilder />);
    fireEvent.click(await screen.findByRole("button", { name: "Define a New Boundary" }));
    fireEvent.click(screen.getByText("Work"));
    fireEvent.change(screen.getByPlaceholderText("What limit are you setting?"), { target: { value: "I won't answer work messages after 7pm" } });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
