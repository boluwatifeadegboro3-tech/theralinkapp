import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { DailyCheckInCard } from "../DailyCheckInCard";

// Mock i18n
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        "checkIn.title": "Daily Check-In",
        "checkIn.description": "How are you feeling today?",
        "checkIn.button": "Check In",
        "status.checkedIn": "Completed for today ✓",
      };
      return translations[key] || key;
    },
  }),
}));

describe("DailyCheckInCard", () => {
  it("renders check-in card title", () => {
    render(<DailyCheckInCard todayCheckedIn={false} hasRiskFlag={false} />);
    expect(screen.getByText("Daily Check-In")).toBeInTheDocument();
  });

  it("shows pending state when not checked in", () => {
    render(<DailyCheckInCard todayCheckedIn={false} hasRiskFlag={false} />);
    expect(screen.getByText("How are you feeling today?")).toBeInTheDocument();
  });

  it("shows completed state when checked in", () => {
    render(<DailyCheckInCard todayCheckedIn={true} hasRiskFlag={false} />);
    expect(screen.getByText("Completed for today ✓")).toBeInTheDocument();
  });

  it("has link to check-in page", () => {
    render(<DailyCheckInCard todayCheckedIn={false} hasRiskFlag={false} />);
    const link = screen.getByRole("link", { name: /Check In/i });
    expect(link).toHaveAttribute("href", "/check-in");
  });

  it("uses success styling when checked in", () => {
    const { container } = render(
      <DailyCheckInCard todayCheckedIn={true} hasRiskFlag={false} />
    );
    const card = container.firstChild as HTMLElement;
    expect(card.className).toContain("success");
  });

  it("disables button when hasRiskFlag is true", () => {
    render(<DailyCheckInCard todayCheckedIn={false} hasRiskFlag={true} />);
    const button = screen.getByRole("button", { name: /Check In/i });
    expect(button).toBeDisabled();
  });
});
