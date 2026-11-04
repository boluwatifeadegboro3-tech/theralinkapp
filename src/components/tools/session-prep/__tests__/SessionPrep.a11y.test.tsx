import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added once
// any field has content doesn't introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }) }) }) },
}));

import { SessionPrep } from "../SessionPrep";

describe("SessionPrep accessibility", () => {
  it("has no axe violations once the Save-as-Moment button is showing", async () => {
    const { container } = render(<SessionPrep />);
    const textareas = await screen.findAllByRole("textbox");
    fireEvent.change(textareas[0], { target: { value: "A difficult conversation with my manager" } });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
