import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () =>
          Promise.resolve({
            data: [{ provider: "google", account_email: "jordan@example.com" }],
            error: null,
          }),
      }),
    }),
  },
}));

import { TherapistIntegrationsCard } from "../TherapistIntegrationsCard";

describe("TherapistIntegrationsCard accessibility", () => {
  it("has no axe violations once a connection has loaded (connected + not-connected branches)", async () => {
    const { container, getByText } = render(<TherapistIntegrationsCard />);
    await waitFor(() => expect(getByText(/jordan@example.com/)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
