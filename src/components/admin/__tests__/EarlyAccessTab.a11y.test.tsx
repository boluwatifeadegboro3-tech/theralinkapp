import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () => ({
          limit: () =>
            Promise.resolve({
              data: [
                { id: "s1", email: "signup1@example.com", role: "client", source: "landing", locale: "en", notified: false, created_at: new Date().toISOString() },
                { id: "s2", email: "signup2@example.com", role: "therapist", source: "referral", locale: "en", notified: true, created_at: new Date().toISOString() },
              ],
              error: null,
            }),
        }),
      }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
  },
}));

import { EarlyAccessTab } from "../EarlyAccessTab";

describe("EarlyAccessTab accessibility", () => {
  it("has no axe violations with real signup rows loaded", async () => {
    const { container } = render(<EarlyAccessTab />);

    await waitFor(() => expect(screen.getByText("signup1@example.com")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
