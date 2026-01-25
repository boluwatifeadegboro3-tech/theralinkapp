import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { PeerCirclesCard } from "../PeerCirclesCard";

// Mock i18n
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "circles.title": "Peer Circles",
        "circles.description": "Connect with others on similar journeys",
        "circles.viewAll": "View All Circles",
      };
      return translations[key] || key;
    },
  }),
}));

describe("PeerCirclesCard", () => {
  it("renders circles card title", () => {
    render(<PeerCirclesCard isPremium={true} hasRiskFlag={false} />);
    expect(screen.getByText("Peer Circles")).toBeInTheDocument();
  });

  it("displays description for premium users", () => {
    render(<PeerCirclesCard isPremium={true} hasRiskFlag={false} />);
    // Multiple elements have this text (header description + content description)
    expect(screen.getAllByText("Connect with others on similar journeys").length).toBeGreaterThan(0);
  });

  it("has link to circles page for premium users", () => {
    render(<PeerCirclesCard isPremium={true} hasRiskFlag={false} />);
    const link = screen.getByRole("link", { name: /View All Circles/i });
    expect(link).toHaveAttribute("href", "/circles");
  });

  it("shows upgrade button for free users", () => {
    render(<PeerCirclesCard isPremium={false} hasRiskFlag={false} />);
    expect(screen.getByRole("button", { name: /Upgrade to Access/i })).toBeInTheDocument();
  });

  it("shows lock icon for free users", () => {
    const { container } = render(<PeerCirclesCard isPremium={false} hasRiskFlag={false} />);
    const lockIcon = container.querySelector('.lucide-lock');
    expect(lockIcon).toBeInTheDocument();
  });

  it("disables button when hasRiskFlag is true for premium users", () => {
    render(<PeerCirclesCard isPremium={true} hasRiskFlag={true} />);
    const button = screen.getByRole("button", { name: /View All Circles/i });
    expect(button).toBeDisabled();
  });
});
