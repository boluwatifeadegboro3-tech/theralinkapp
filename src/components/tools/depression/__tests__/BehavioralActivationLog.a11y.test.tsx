import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => {
  let entries: Record<string, unknown>[] = [];
  return {
    supabase: {
      from: () => ({
        select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: entries, error: null }) }) }) }) }),
        insert: (row: { entry_data: Record<string, unknown> }) => {
          entries = [...entries, { id: `entry-${entries.length + 1}`, created_at: new Date().toISOString(), entry_data: row.entry_data }];
          return Promise.resolve({ data: null, error: null });
        },
      }),
    },
  };
});

import { BehavioralActivationLog } from "../BehavioralActivationLog";

describe("BehavioralActivationLog accessibility", () => {
  it("has no axe violations with a planned activity showing", async () => {
    const { container } = render(<BehavioralActivationLog />);
    fireEvent.click(await screen.findByRole("button", { name: /Plan an activity/i }));

    const input = await screen.findByPlaceholderText(/add your own/i);
    fireEvent.change(input, { target: { value: "Take a walk outside" } });
    fireEvent.click(screen.getByRole("button", { name: /Add$/i }));

    await waitFor(() => expect(screen.getByText("Take a walk outside")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
