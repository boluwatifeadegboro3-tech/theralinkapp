import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SubscriptionStatusBanner } from "../SubscriptionStatusBanner";

describe("SubscriptionStatusBanner", () => {
  const mockOnUpgrade = vi.fn();

  it("shows free tier message with low usage", () => {
    render(
      <SubscriptionStatusBanner
        tier="free"
        currentClientCount={1}
        clientLimit={3}
        usagePercentage={33}
        isNearLimit={false}
        onUpgrade={mockOnUpgrade}
      />
    );
    expect(screen.getByText("1/3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Upgrade/i })).toBeInTheDocument();
  });

  it("shows warning when near limit", () => {
    const { container } = render(
      <SubscriptionStatusBanner
        tier="free"
        currentClientCount={2}
        clientLimit={3}
        usagePercentage={67}
        isNearLimit={true}
        onUpgrade={mockOnUpgrade}
      />
    );
    // Near the limit, the usage bar turns amber as the warning.
    expect(screen.getByText("2/3")).toBeInTheDocument();
    expect(container.firstElementChild?.className).toContain("border-amber-400/40");
  });

  it("shows starter tier correctly", () => {
    render(
      <SubscriptionStatusBanner
        tier="starter"
        currentClientCount={5}
        clientLimit={10}
        usagePercentage={50}
        isNearLimit={false}
        onUpgrade={mockOnUpgrade}
      />
    );
    expect(screen.getByText(/Starter/i)).toBeInTheDocument();
  });

  it("shows pro tier correctly", () => {
    render(
      <SubscriptionStatusBanner
        tier="pro"
        currentClientCount={25}
        clientLimit={50}
        usagePercentage={50}
        isNearLimit={false}
        onUpgrade={mockOnUpgrade}
      />
    );
    expect(screen.getByText(/Pro/i)).toBeInTheDocument();
  });

  it("calls onUpgrade when upgrade button clicked", () => {
    render(
      <SubscriptionStatusBanner
        tier="free"
        currentClientCount={3}
        clientLimit={3}
        usagePercentage={100}
        isNearLimit={true}
        onUpgrade={mockOnUpgrade}
      />
    );
    const upgradeButton = screen.getByRole("button", { name: /Upgrade/i });
    fireEvent.click(upgradeButton);
    expect(mockOnUpgrade).toHaveBeenCalled();
  });
});
