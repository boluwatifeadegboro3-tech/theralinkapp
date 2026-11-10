import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "therapist-1" } }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () =>
          Promise.resolve({
            data: [
              { provider: "google", account_email: "th1@gmail.com" },
              { provider: "zoom", account_email: "th1@zoom.com" },
            ],
            error: null,
          }),
      }),
    }),
  },
}));

import { TherapistIntegrationsCard } from "../TherapistIntegrationsCard";

describe("TherapistIntegrationsCard accessibility", () => {
  it("has no axe violations with both Google and Zoom already connected (Disconnect branch)", async () => {
    const { container } = render(<TherapistIntegrationsCard />);

    await waitFor(() => expect(screen.getAllByRole("button", { name: /disconnect/i }).length).toBe(2));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
