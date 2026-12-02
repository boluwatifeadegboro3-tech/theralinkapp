import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { EngagementSummaryTable, rateLabel, type EngagementSummary } from "../EngagementSummaryCard";

const data: EngagementSummary = {
  window_days: 30, new_people: 40, active_7_days: 12, active_in_window: 30,
  return_week_2: { cohort: 20, returned: 5 }, return_month_1: { cohort: 0, returned: 0 },
  check_ins: 50, moments: 22, journal_entries: 9, steps_completed: 31, steps_helped: 12, steps_did_not_help: 4,
  thera_conversations_3_plus: 7, homework_set: 6, homework_completed: 3,
};

describe("EngagementSummaryTable", () => {
  it("shows return rates honestly, including when there is no cohort yet", async () => {
    const { container } = render(<EngagementSummaryTable data={data} />);
    expect(screen.getByText("5 of 20 (25%)")).toBeInTheDocument();
    expect(screen.getByText("Not enough people yet")).toBeInTheDocument();
    expect(screen.getByText("12 of 16 answered")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("formats rates", () => {
    expect(rateLabel({ cohort: 3, returned: 1 })).toBe("1 of 3 (33%)");
  });
});
