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

import { MicroTaskGoals } from "../MicroTaskGoals";

describe("MicroTaskGoals accessibility", () => {
  it("has no axe violations with a goal and a task added", async () => {
    const { container } = render(<MicroTaskGoals />);

    const goalInput = await screen.findByPlaceholderText(/improve sleep routine/i);
    fireEvent.change(goalInput, { target: { value: "Clean the apartment" } });
    fireEvent.keyDown(goalInput, { key: "Enter" });

    const taskInput = await screen.findByPlaceholderText(/add a micro-task/i);
    fireEvent.change(taskInput, { target: { value: "Wash the dishes" } });
    fireEvent.keyDown(taskInput, { key: "Enter" });

    await waitFor(() => expect(screen.getByText("Wash the dishes")).toBeInTheDocument());
    fireEvent.click(screen.getByText("Wash the dishes"));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
