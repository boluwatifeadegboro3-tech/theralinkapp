import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/hooks/useTherapistSubscription", () => ({
  useTherapistSubscription: () => ({
    status: { tier: "free", currentClientCount: 2, clientLimit: 3 },
    loading: false,
    checkoutLoading: false,
    usagePercentage: 67,
    isNearLimit: true,
    tierConfig: { name: "Free" },
    createCheckout: vi.fn(),
    openCustomerPortal: vi.fn(),
  }),
}));

import { TherapistSubscriptionCard } from "../TherapistSubscriptionCard";

describe("TherapistSubscriptionCard accessibility", () => {
  it("has no axe violations on the free-tier 3-plan comparison with annual billing selected", async () => {
    const { container } = render(<TherapistSubscriptionCard />);
    fireEvent.click(screen.getByRole("button", { name: /annual/i }));
    expect(screen.getByRole("button", { name: /upgrade to pro/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
