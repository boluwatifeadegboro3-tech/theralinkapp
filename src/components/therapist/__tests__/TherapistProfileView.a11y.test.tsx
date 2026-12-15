import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, refreshProfile: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () =>
            Promise.resolve({
              data: { sliding_scale: true, lgbtq_affirming: true, faith_based: false },
              error: null,
            }),
        }),
      }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { TherapistProfileView } from "../TherapistProfileView";

describe("TherapistProfileView accessibility", () => {
  it("has no axe violations with the Clinical section open (its sliding-scale/LGBTQ+/faith-based switches showing)", async () => {
    const { container } = render(<TherapistProfileView initialSection="clinical" />);
    await waitFor(() => expect(screen.getAllByRole("switch").length).toBeGreaterThan(0));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations with the header, strength bar and grouped rows showing (with billing row)", async () => {
    const { container } = render(<TherapistProfileView onNavigate={vi.fn()} />);
    await waitFor(() => expect(screen.getByRole("progressbar")).toBeInTheDocument());
    expect(screen.getByText("What clients see")).toBeInTheDocument();
    expect(screen.getByText("Billing and plan")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
