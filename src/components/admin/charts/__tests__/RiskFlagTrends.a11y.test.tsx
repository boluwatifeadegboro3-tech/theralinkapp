import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { RiskFlagTrends } from "../RiskFlagTrends";

describe("RiskFlagTrends accessibility", () => {
  it("has no axe violations with unresolved flags and trend data present", async () => {
    const dailyRiskFlags = Array.from({ length: 14 }, (_, i) => ({
      date: new Date(Date.now() - i * 86_400_000).toISOString(),
      count: i % 3,
    }));

    const { container } = render(
      <RiskFlagTrends
        dailyRiskFlags={dailyRiskFlags}
        unresolvedFlags={3}
        flagsThisWeek={8}
        resolvedThisWeek={5}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
