import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () =>
          Promise.resolve({
            data: [
              { id: "f1", key: "new_checkout_flow", name: "New checkout flow", description: "Rolling out the redesigned checkout.", enabled: true, rollout_percentage: 50 },
            ],
            error: null,
          }),
      }),
    }),
  },
}));

import { FeatureFlagsTab } from "../FeatureFlagsTab";

describe("FeatureFlagsTab accessibility", () => {
  it("has no axe violations with a real flag row and the new-flag dialog open", async () => {
    const { container } = render(<FeatureFlagsTab />);

    await screen.findByText("new_checkout_flow");

    fireEvent.click(screen.getByRole("button", { name: /new flag/i }));
    const dialog = await screen.findByRole("dialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
