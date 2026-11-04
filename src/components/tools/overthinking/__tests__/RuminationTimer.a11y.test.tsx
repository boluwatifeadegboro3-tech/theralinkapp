import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added to
// the post-timer reflection screen doesn't introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));

import { RuminationTimer } from "../RuminationTimer";

describe("RuminationTimer accessibility", () => {
  it("has no axe violations on the post-timer reflection screen", async () => {
    const { container } = render(<RuminationTimer />);
    fireEvent.change(screen.getByPlaceholderText("Write down what's on your mind..."), {
      target: { value: "Whether I said the wrong thing in the meeting" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Start Worry Time/i }));
    fireEvent.click(screen.getByRole("button", { name: /End Early/i }));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
