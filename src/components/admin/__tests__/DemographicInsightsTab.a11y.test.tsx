import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: {
          range_start: new Date().toISOString(),
          range_end: new Date().toISOString(),
          total_checkins: 240,
          by_region: [{ key: "west", count: 120, suppressed: false }, { key: "east", count: 3, suppressed: true }],
          by_age_range: [{ key: "25_34", count: 80, suppressed: false }],
          by_therapy_type: [{ key: "cbt", count: 60, suppressed: false }],
          by_track_focus: [{ key: "anxiety", count: 90, suppressed: false }],
          avg_mood_by_region: [{ region: "west", avg_mood: 3.4, n: 40, suppressed: false }],
          onboarding_demographics: {
            by_age_range: [{ key: "25_34", count: 50, suppressed: false }],
            by_region: [{ key: "west", count: 70, suppressed: false }],
            by_therapy_type: [{ key: "cbt", count: 30, suppressed: false }],
          },
        },
        error: null,
      }),
  },
}));

import { DemographicInsightsTab } from "../DemographicInsightsTab";

describe("DemographicInsightsTab accessibility", () => {
  it("has no axe violations with real aggregate data loaded, including a suppressed bucket", async () => {
    const { container } = render(<DemographicInsightsTab />);

    await waitFor(() => expect(screen.getByText(/240/)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
