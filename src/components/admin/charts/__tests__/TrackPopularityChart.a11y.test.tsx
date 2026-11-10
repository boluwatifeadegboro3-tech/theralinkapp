import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { TrackPopularityChart } from "../TrackPopularityChart";

describe("TrackPopularityChart accessibility", () => {
  it("has no axe violations with real track enrollment data (not the empty-state branch)", async () => {
    const trackStats = [
      { trackId: "t1", name: "Anxiety Track", enrollments: 120, completions: 80, completionRate: 66.7 },
      { trackId: "t2", name: "Sleep Track", enrollments: 90, completions: 40, completionRate: 44.4 },
    ];

    const { container } = render(
      <TrackPopularityChart trackStats={trackStats} totalModulesCompleted={320} avgModulesPerUser={3.1} />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
