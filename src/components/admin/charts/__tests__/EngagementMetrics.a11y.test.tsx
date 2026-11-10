import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { EngagementMetrics } from "../EngagementMetrics";

describe("EngagementMetrics accessibility", () => {
  it("has no axe violations with real check-in data plotted", async () => {
    const dailyCheckIns = Array.from({ length: 14 }, (_, i) => ({
      date: new Date(Date.now() - i * 86_400_000).toISOString(),
      count: 10 + i,
    }));

    const { container } = render(
      <EngagementMetrics
        dailyCheckIns={dailyCheckIns}
        dailyActiveUsers={42}
        weeklyActiveUsers={180}
        avgCheckInsPerUser={2.3}
        checkInGrowthPercent={-4.5}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
