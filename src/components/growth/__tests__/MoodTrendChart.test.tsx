import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { MoodTrendChart } from "../MoodTrendChart";
import type { DayPoint } from "@/hooks/useProgressStory";

vi.mock("react-i18next", () => ({
  useTranslation: (ns: string) => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      const translations: Record<string, Record<string, string>> = {
        dashboard: {
          "growthPage.moodTrend.notEnoughData": "Not enough mood check-ins yet to draw a trend.",
          "growthPage.moodTrend.tooltip": `Mood: ${opts?.score}/10`,
          "growthPage.moodTrend.sessionDay": "Marked days had a therapy session",
        },
      };
      return translations[ns]?.[key] || key;
    },
  }),
}));

function daily(values: (number | null)[]): DayPoint[] {
  const start = new Date("2026-01-01T00:00:00Z");
  return values.map((value, index) => {
    const date = new Date(start);
    date.setDate(date.getDate() + index);
    return { date: date.toISOString().slice(0, 10), value, entries: value == null ? 0 : 1, state: value == null ? "empty" : "steady" };
  });
}

describe("MoodTrendChart", () => {
  it("shows the not-enough-data message with fewer than 2 logged days", () => {
    render(<MoodTrendChart daily={daily([5])} />);
    expect(screen.getByText("Not enough mood check-ins yet to draw a trend.")).toBeInTheDocument();
  });

  it("omits the session-day legend when no sessionDates are given", () => {
    render(<MoodTrendChart daily={daily([5, 6, 7])} />);
    expect(screen.queryByText("Marked days had a therapy session")).not.toBeInTheDocument();
  });

  it("omits the session-day legend when sessionDates don't match any logged day", () => {
    render(<MoodTrendChart daily={daily([5, 6, 7])} sessionDates={["1999-01-01"]} />);
    expect(screen.queryByText("Marked days had a therapy session")).not.toBeInTheDocument();
  });

  it("shows the session-day legend when a sessionDate matches a logged day", () => {
    const days = daily([5, 6, 7]);
    render(<MoodTrendChart daily={days} sessionDates={[days[1].date]} />);
    expect(screen.getByText("Marked days had a therapy session")).toBeInTheDocument();
  });
});
