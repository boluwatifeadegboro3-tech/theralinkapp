import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { RiskFlagWarning } from "../RiskFlagWarning";

// Mock i18n - must match the actual keys used in the component
vi.mock("react-i18next", () => ({
  useTranslation: (ns: string) => ({
    t: (key: string) => {
      const translations: Record<string, Record<string, string>> = {
        dashboard: {
          "riskWarning.title": "We're Here for You",
          "riskWarning.message": "Based on your recent check-in, we want to make sure you have access to support.",
        },
        common: {
          "nav.getHelp": "Get Help Now",
        },
      };
      return translations[ns]?.[key] || key;
    },
  }),
}));

describe("RiskFlagWarning", () => {
  it("renders nothing when hasRiskFlag is false", () => {
    const { container } = render(<RiskFlagWarning hasRiskFlag={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders warning when hasRiskFlag is true", () => {
    render(<RiskFlagWarning hasRiskFlag={true} />);
    expect(screen.getByText("We're Here for You")).toBeInTheDocument();
  });

  it("displays support message", () => {
    render(<RiskFlagWarning hasRiskFlag={true} />);
    expect(screen.getByText(/access to support/i)).toBeInTheDocument();
  });

  it("has link to get-help page", () => {
    render(<RiskFlagWarning hasRiskFlag={true} />);
    const link = screen.getByRole("link", { name: "Get Help Now" });
    expect(link).toHaveAttribute("href", "/get-help");
  });

  it("uses destructive/warning styling", () => {
    const { container } = render(<RiskFlagWarning hasRiskFlag={true} />);
    const warning = container.firstChild as HTMLElement;
    expect(warning.className).toContain("destructive");
  });
});
