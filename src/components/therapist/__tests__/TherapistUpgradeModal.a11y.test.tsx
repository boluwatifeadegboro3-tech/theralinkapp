import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/hooks/useTherapistSubscription", () => ({
  useTherapistSubscription: () => ({
    status: { tier: "free", currentClientCount: 3, clientLimit: 3 },
    checkoutLoading: false,
    createCheckout: vi.fn(),
  }),
}));

import { TherapistUpgradeModal } from "../TherapistUpgradeModal";

describe("TherapistUpgradeModal accessibility", () => {
  it("has no axe violations on the limit-reached reason with monthly billing selected", async () => {
    const { container } = render(
      <TherapistUpgradeModal open onOpenChange={vi.fn()} reason="limit_reached" />,
    );
    fireEvent.click(screen.getByRole("button", { name: /monthly/i }));
    expect(screen.getByRole("button", { name: /choose starter/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
