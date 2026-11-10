import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added to
// the "complete" step doesn't introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));

import { WorryTree } from "../WorryTree";

describe("WorryTree accessibility", () => {
  it("has no axe violations on the completion step", async () => {
    const { container } = render(<WorryTree />);
    fireEvent.change(await screen.findByPlaceholderText("I'm worried about..."), {
      target: { value: "I might fail my exam" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Continue/ }));
    fireEvent.click(await screen.findByRole("button", { name: /No, I can't/ }));
    fireEvent.click(await screen.findByText("Accept uncertainty"));
    fireEvent.click(await screen.findByRole("button", { name: /Complete/ }));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
