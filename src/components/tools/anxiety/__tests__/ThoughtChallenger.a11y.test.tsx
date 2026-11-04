import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added to
// the final (balanced thought) step doesn't introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }),
      insert: () => Promise.resolve({ data: null, error: null }),
    }),
  },
}));

import { ThoughtChallenger } from "../ThoughtChallenger";

describe("ThoughtChallenger accessibility", () => {
  it("has no axe violations on the final step", async () => {
    const { container } = render(<ThoughtChallenger />);
    fireEvent.click(await screen.findByRole("button", { name: /New Challenge/i }));

    fireEvent.change(await screen.findByPlaceholderText(/about to give a presentation/i), {
      target: { value: "I had to speak up in a meeting" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.change(await screen.findByPlaceholderText(/going to embarrass myself/i), {
      target: { value: "Everyone will think I'm not capable" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.change(await screen.findByPlaceholderText("Or type your own emotion..."), { target: { value: "Anxious" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByPlaceholderText(/support this thought/i);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    await screen.findByPlaceholderText(/contradicts this thought/i);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
