import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added once
// both the critic statement and its translation are filled in doesn't
// introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ eq: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) }) }) }) },
}));

import { InnerCriticTranslator } from "../InnerCriticTranslator";

describe("InnerCriticTranslator accessibility", () => {
  it("has no axe violations once the Save-as-Moment button is showing", async () => {
    const { container } = render(<InnerCriticTranslator />);
    const textareas = await screen.findAllByRole("textbox");
    fireEvent.change(textareas[0], { target: { value: "I always mess this up" } });
    fireEvent.change(textareas[1], { target: { value: "I'm learning, and one mistake isn't the whole story" } });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
