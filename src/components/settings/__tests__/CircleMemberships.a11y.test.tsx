import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          in: () =>
            Promise.resolve({
              data: [
                { status: "active", circles: { id: "c1", title: "Anxiety Circle", topic: "Anxiety", schedule_text: "Tuesdays 6pm" } },
                { status: "waitlist", circles: { id: "c2", title: "Grief Circle", topic: "Grief", schedule_text: null } },
              ],
              error: null,
            }),
        }),
      }),
      delete: () => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
    }),
  },
}));

import { CircleMemberships } from "../CircleMemberships";

describe("CircleMemberships accessibility", () => {
  it("has no axe violations with real circles listed (active + waitlisted) and the leave dialog open", async () => {
    const { container } = render(<CircleMemberships userId="user-1" />);

    await screen.findByText("Anxiety Circle");
    fireEvent.click(screen.getByRole("button", { name: /leave anxiety circle/i }));
    const dialog = await screen.findByRole("dialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
