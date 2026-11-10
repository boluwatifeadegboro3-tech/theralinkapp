import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "user-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/useLinkedTherapist", () => ({ useLinkedTherapist: () => ({ hasTherapist: true, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            order: () => ({
              limit: () => ({ maybeSingle: () => Promise.resolve({ data: { therapist_user_id: "t1" }, error: null }) }),
            }),
          }),
        }),
      }),
    }),
    rpc: () => Promise.resolve({ data: [{ display_name: "Dr. Jane Doe" }], error: null }),
  },
}));

import { ConnectTherapistCard } from "../ConnectTherapistCard";

describe("ConnectTherapistCard accessibility", () => {
  it("has no axe violations in the already-connected branch (shows therapist name + View button)", async () => {
    const { container } = render(<ConnectTherapistCard />);

    await waitFor(() => expect(screen.getByText("Dr. Jane Doe")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
