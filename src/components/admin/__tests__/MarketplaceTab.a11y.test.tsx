import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        or: () => ({
          order: () =>
            Promise.resolve({
              data: [
                { id: "t1", nickname: "Dr. One", public_display_name: "Dr. One", email: "one@example.com", discoverable: true, discoverable_status: "approved", therapist_specialties: ["Anxiety"] },
              ],
              error: null,
            }),
        }),
      }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
  },
}));

import { MarketplaceTab } from "../MarketplaceTab";

describe("MarketplaceTab accessibility", () => {
  it("has no axe violations with the remove-listing confirmation dialog open", async () => {
    const { container } = render(<MarketplaceTab />);

    await screen.findByText("Dr. One");
    fireEvent.click(screen.getByRole("button", { name: /remove/i }));
    const dialog = await screen.findByRole("alertdialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
