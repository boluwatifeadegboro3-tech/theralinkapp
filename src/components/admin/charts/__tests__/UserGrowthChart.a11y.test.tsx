import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { UserGrowthChart } from "../UserGrowthChart";

describe("UserGrowthChart accessibility", () => {
  it("has no axe violations with real daily registration data plotted", async () => {
    const data = Array.from({ length: 10 }, (_, i) => ({
      date: new Date(Date.now() - i * 86_400_000).toISOString(),
      count: 5 + i,
    }));

    const { container } = render(
      <UserGrowthChart data={data} totalUsers={320} newUsersThisWeek={28} growthPercent={12.5} />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
