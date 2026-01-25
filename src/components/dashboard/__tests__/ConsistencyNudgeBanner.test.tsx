import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { ConsistencyNudgeBanner } from "../ConsistencyNudgeBanner";

// Mock i18n
vi.mock("react-i18next", () => ({
  useTranslation: (ns: string) => ({
    t: (key: string, options?: { count?: number }) => {
      const translations: Record<string, Record<string, string>> = {
        dashboard: {
          "checkIn.description": "Regular check-ins help track your progress.",
          "checkIn.button": "Check In Now",
        },
        common: {
          "time.daysAgo": `${options?.count || 0} days since your last check-in`,
        },
      };
      return translations[ns]?.[key] || key;
    },
  }),
}));

describe("ConsistencyNudgeBanner", () => {
  it("renders nothing when todayCheckedIn is true", () => {
    const { container } = render(
      <ConsistencyNudgeBanner lastCheckInDaysAgo={3} todayCheckedIn={true} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing when lastCheckInDaysAgo is null", () => {
    const { container } = render(
      <ConsistencyNudgeBanner lastCheckInDaysAgo={null} todayCheckedIn={false} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing when lastCheckInDaysAgo is less than 2", () => {
    const { container } = render(
      <ConsistencyNudgeBanner lastCheckInDaysAgo={1} todayCheckedIn={false} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders banner when lastCheckInDaysAgo is 2 or more", () => {
    render(
      <ConsistencyNudgeBanner lastCheckInDaysAgo={3} todayCheckedIn={false} />
    );
    expect(screen.getByText(/3 days/i)).toBeInTheDocument();
  });

  it("has link to check-in page", () => {
    render(
      <ConsistencyNudgeBanner lastCheckInDaysAgo={3} todayCheckedIn={false} />
    );
    const link = screen.getByRole("link", { name: /Check In Now/i });
    expect(link).toHaveAttribute("href", "/check-in");
  });
});
