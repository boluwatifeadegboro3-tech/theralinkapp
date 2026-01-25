import { describe, it, expect } from "vitest";
import { render, screen } from "@/test/test-utils";
import { PremiumUpgradeBanner } from "../PremiumUpgradeBanner";

// Note: This component doesn't use i18n, it has hardcoded text

describe("PremiumUpgradeBanner", () => {
  it("renders nothing when user is premium", () => {
    const { container } = render(<PremiumUpgradeBanner isPremium={true} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders upgrade banner when user is not premium", () => {
    render(<PremiumUpgradeBanner isPremium={false} />);
    expect(screen.getByText("Upgrade to Premium")).toBeInTheDocument();
  });

  it("displays feature highlights", () => {
    render(<PremiumUpgradeBanner isPremium={false} />);
    expect(screen.getByText(/guided tracks/i)).toBeInTheDocument();
  });

  it("has upgrade button", () => {
    render(<PremiumUpgradeBanner isPremium={false} />);
    expect(screen.getByRole("button", { name: /View Plans/i })).toBeInTheDocument();
  });

  it("links to profile page for upgrade", () => {
    render(<PremiumUpgradeBanner isPremium={false} />);
    const link = screen.getByRole("link", { name: /View Plans/i });
    expect(link).toHaveAttribute("href", "/profile");
  });
});
