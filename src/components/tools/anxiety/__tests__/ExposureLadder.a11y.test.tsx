import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

// Stateful mock so adding an item actually shows up in the ladder list on
// the refetch that follows -- exercising the non-empty-list branch (badges,
// attempt counters, action buttons), not just the bare add-item form.
vi.mock("@/integrations/supabase/client", () => {
  let items: Record<string, unknown>[] = [];
  return {
    supabase: {
      from: () => ({
        select: () => ({ eq: () => ({ order: () => Promise.resolve({ data: items, error: null }) }) }),
        insert: (row: Record<string, unknown>) => {
          items = [
            ...items,
            { id: `item-${items.length + 1}`, attempts: 0, successful_attempts: 0, last_attempt_at: null, notes: null, ...row },
          ];
          return Promise.resolve({ data: null, error: null });
        },
      }),
    },
  };
});

import { ExposureLadder } from "../ExposureLadder";

describe("ExposureLadder accessibility", () => {
  it("has no axe violations once an item has been added to the ladder", async () => {
    const { container } = render(<ExposureLadder />);
    fireEvent.click(await screen.findByRole("button", { name: /Add Item to Ladder/i }));

    fireEvent.change(screen.getByPlaceholderText(/./), {
      target: { value: "Speaking up in a meeting" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add to Ladder" }));

    await waitFor(() => expect(screen.getByText("Speaking up in a meeting")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
