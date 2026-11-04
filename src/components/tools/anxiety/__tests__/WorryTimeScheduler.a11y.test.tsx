import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, within } from "@/test/test-utils";

// Phase 3 continuation (PR #316): confirms the SaveAsMomentButton added to
// the "process worry" dialog doesn't introduce an axe violation.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () =>
              Promise.resolve({
                data: [
                  {
                    id: "worry-1",
                    created_at: new Date().toISOString(),
                    entry_data: { worry: "Whether I locked the front door", scheduled_time: new Date().toISOString(), processed: false },
                  },
                ],
                error: null,
              }),
          }),
        }),
      }),
    }),
  },
}));

import { WorryTimeScheduler } from "../WorryTimeScheduler";

describe("WorryTimeScheduler accessibility", () => {
  it("has no axe violations once a resolution is typed in the process dialog", async () => {
    const { container } = render(<WorryTimeScheduler />);
    const worryText = await screen.findByText("Whether I locked the front door");
    const row = worryText.closest("div.flex.items-start") as HTMLElement;
    const processButton = within(row).getAllByRole("button")[0];
    fireEvent.click(processButton);
    fireEvent.change(screen.getByPlaceholderText("Is this worry actionable? What can you do about it?"), {
      target: { value: "Checked the camera feed, it's locked" },
    });
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
