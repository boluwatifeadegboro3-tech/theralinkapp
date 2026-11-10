import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/useAdminFunnelAnalytics", () => ({
  useAdminFunnelAnalytics: () => ({
    data: {
      steps: [
        { name: "Landing Page", count: 100, conversionRate: 100 },
        { name: "Started Signup", count: 60, conversionRate: 60 },
        { name: "Completed Signup", count: 40, conversionRate: 67 },
      ],
      totalVisitors: 100,
      completedSignups: 40,
      overallConversion: 40,
      dailyEvents: [
        { date: "2024-01-01", count: 10 },
        { date: "2024-01-02", count: 15 },
      ],
    },
    loading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

import { FunnelAnalyticsDashboard } from "../FunnelAnalyticsDashboard";

describe("FunnelAnalyticsDashboard accessibility", () => {
  it("has no axe violations with real funnel data loaded", async () => {
    const { container } = render(<FunnelAnalyticsDashboard />);

    await waitFor(() => expect(screen.getByText("Landing Page")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
