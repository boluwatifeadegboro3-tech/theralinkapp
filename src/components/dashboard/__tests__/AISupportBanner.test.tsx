import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { AISupportBanner } from "../AISupportBanner";

// Mock i18n
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "aiSupport.title": "Need to Talk?",
        "aiSupport.description": "Our AI companion is here to listen and support you 24/7.",
        "aiSupport.button": "Start Chat",
      };
      return translations[key] || key;
    },
  }),
}));

describe("AISupportBanner", () => {
  it("renders support banner when hasRiskFlag is false", () => {
    render(<AISupportBanner hasRiskFlag={false} />);
    expect(screen.getByText("Need to Talk?")).toBeInTheDocument();
  });

  it("renders nothing when hasRiskFlag is true", () => {
    // The actual component returns null when hasRiskFlag is true
    const { container } = render(<AISupportBanner hasRiskFlag={true} />);
    expect(container.firstChild).toBeNull();
  });

  it("has link to support chat", () => {
    render(<AISupportBanner hasRiskFlag={false} />);
    const link = screen.getByRole("link", { name: /Start Chat/i });
    expect(link).toHaveAttribute("href", "/support-chat");
  });

  it("displays AI companion description", () => {
    render(<AISupportBanner hasRiskFlag={false} />);
    expect(screen.getByText(/AI companion/i)).toBeInTheDocument();
  });
});
