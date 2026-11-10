import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { AdminStatsGrid } from "../AdminStatsGrid";

describe("AdminStatsGrid accessibility", () => {
  it("has no axe violations once real stat values are loaded", async () => {
    const { container } = render(
      <AdminStatsGrid
        stats={{
          totalUsers: 128,
          activeCheckIns: 42,
          activeCircleMembers: 17,
          unresolvedFlags: 3,
        }}
        loading={false}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
