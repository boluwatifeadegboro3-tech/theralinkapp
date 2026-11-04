import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// New "Trouble sleeping" need-category: confirms the checklist's checked
// state and the "last night" recap don't introduce axe violations.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }) }),
      insert: () => Promise.resolve({ data: null, error: null }),
    }),
  },
}));

import { SleepWindDown } from "../SleepWindDown";

describe("SleepWindDown accessibility", () => {
  it("has no axe violations once a checklist item is checked", async () => {
    const { container } = render(<SleepWindDown />);
    const item = await screen.findByText("Same wake time tomorrow");
    fireEvent.click(item.closest("button")!);
    await waitFor(() => expect(screen.getByText("1/5 tonight")).toBeInTheDocument());
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
