import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { SubscriptionStatusBanner } from "../SubscriptionStatusBanner";

describe("SubscriptionStatusBanner accessibility", () => {
  it("has no axe violations near the client limit (usage bar + upgrade action)", async () => {
    const { container } = render(
      <SubscriptionStatusBanner
        tier="free"
        currentClientCount={2}
        clientLimit={3}
        usagePercentage={67}
        isNearLimit
        onUpgrade={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /upgrade/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations on the lapsed-payment branch", async () => {
    const { container } = render(
      <SubscriptionStatusBanner
        tier="starter"
        currentClientCount={5}
        clientLimit={10}
        usagePercentage={50}
        isNearLimit={false}
        isLapsed
        onUpgrade={vi.fn()}
        onManageBilling={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /update billing/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
