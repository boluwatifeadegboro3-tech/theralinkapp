import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/hooks/useTherapistSubscription", () => ({
  useTherapistSubscription: () => ({
    status: { tier: "free" },
    loading: false,
    createCheckout: vi.fn(),
    checkoutLoading: false,
  }),
}));
vi.mock("@/lib/subscription-context", () => ({
  useSubscriptionContext: () => ({ isAdmin: false, isModerator: false }),
}));
const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }) }),
    }),
  },
}));

import { TherapistFeatureGate } from "../TherapistFeatureGate";

describe("TherapistFeatureGate accessibility", () => {
  it("has no axe violations on the locked upgrade-prompt branch (tier not met)", async () => {
    const { container } = render(
      <TherapistFeatureGate requiredTier="pro" featureName="Advanced analytics" featureDescription="See deeper trends.">
        <div>Gated content</div>
      </TherapistFeatureGate>,
    );
    expect(await screen.findByText("Advanced analytics")).toBeInTheDocument();
    expect(screen.queryByText("Gated content")).not.toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
