import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }) }),
    }),
  },
}));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: vi.fn().mockResolvedValue({ error: null }) }));

import { HabitTracker } from "../HabitTracker";

describe("HabitTracker accessibility", () => {
  it("has no axe violations with a habit added and the week grid showing", async () => {
    const { container } = render(<HabitTracker />);

    const input = await screen.findByPlaceholderText(/./i);
    fireEvent.change(input, { target: { value: "Morning walk" } });
    fireEvent.click(screen.getByRole("button", { name: "Add habit" }));

    await waitFor(() => expect(screen.getByText("Morning walk")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
