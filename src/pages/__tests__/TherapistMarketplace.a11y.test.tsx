import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "client-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/components/client", () => ({ NextSessionPill: () => <div data-testid="next-session-pill" /> }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: [
          {
            id: "t1",
            nickname: "Jordan",
            public_bio: "I help with anxiety and stress.",
            public_region: "London",
            public_modality: "CBT",
            public_languages: ["English"],
            therapist_avatar_url: null,
            public_focus_areas: ["Anxiety"],
            public_accepting_clients: true,
          },
        ],
        error: null,
      }),
    from: () => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        in: () => Promise.resolve({ data: [], error: null }),
      };
      return chain;
    },
  },
}));

import TherapistMarketplace from "../TherapistMarketplace";

// DesktopShell renders both its own and the mobile nav at once in jsdom (no
// real media query to hide either), which trips an unrelated landmark
// uniqueness violation in the shared shell -- scope to this page's own
// <main> instead, same as Library.a11y.test.tsx.
const mainOf = (container: HTMLElement) => container.querySelector("main")!;

describe("TherapistMarketplace accessibility", () => {
  it("has no axe violations with a discoverable therapist card rendered", async () => {
    const { container } = render(<TherapistMarketplace />);
    await waitFor(() => expect(screen.getByText("Jordan")).toBeInTheDocument());

    const results = await axe(mainOf(container));
    expect(results).toHaveNoViolations();
  });
});
