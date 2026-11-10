import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { CircleAnalytics } from "../CircleAnalytics";

describe("CircleAnalytics accessibility", () => {
  it("has no axe violations with real circle membership data (pie chart + top circles list)", async () => {
    const circleStats = [
      { circleId: "c1", title: "Anxiety Circle", memberCount: 12, activeCount: 10, waitlistCount: 2 },
      { circleId: "c2", title: "Grief Circle", memberCount: 8, activeCount: 8, waitlistCount: 0 },
    ];

    const { container } = render(
      <CircleAnalytics circleStats={circleStats} totalCircleMembers={20} activeCircleMembers={18} />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
