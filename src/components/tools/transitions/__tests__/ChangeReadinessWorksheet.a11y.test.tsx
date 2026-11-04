import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added once
// a transition, a stage, and a response are filled in doesn't introduce an
// axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }) }) }) },
}));

import { ChangeReadinessWorksheet } from "../ChangeReadinessWorksheet";

describe("ChangeReadinessWorksheet accessibility", () => {
  it("has no axe violations once the Save-as-Moment button is showing", async () => {
    const { container } = render(<ChangeReadinessWorksheet />);
    fireEvent.change(await screen.findByPlaceholderText("Describe the transition or change you're navigating…"), {
      target: { value: "Thinking about leaving my job" },
    });
    fireEvent.click(screen.getByText("Contemplation"));
    const responseFields = screen.getAllByPlaceholderText("Your thoughts…");
    fireEvent.change(responseFields[0], { target: { value: "I keep going back and forth" } });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
