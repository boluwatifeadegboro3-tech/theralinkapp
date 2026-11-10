import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-therapist" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () =>
            Promise.resolve({
              data: { status: "pending", reverification_requested_at: "2026-01-01T00:00:00Z" },
              error: null,
            }),
        }),
      }),
    }),
  },
}));

import { CredentialReverificationBanner } from "../CredentialReverificationBanner";

describe("CredentialReverificationBanner accessibility", () => {
  it("has no axe violations once the reverification notice is showing", async () => {
    const { container } = render(<CredentialReverificationBanner />);
    // The banner only renders once the pending-reverification row has loaded.
    await waitFor(() => expect(container.querySelector("[class*='border-amber-500']")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
