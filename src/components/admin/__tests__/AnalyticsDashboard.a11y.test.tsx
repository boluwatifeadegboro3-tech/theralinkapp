import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const dailyMetric = (count: number) => Array.from({ length: 10 }, (_, i) => ({
  date: new Date(Date.now() - i * 86_400_000).toISOString(),
  count: count + i,
}));

vi.mock("@/hooks/useAdminAnalytics", () => ({
  useAdminAnalytics: () => ({
    data: {
      dailyRegistrations: dailyMetric(5),
      totalUsers: 500,
      newUsersThisWeek: 40,
      userGrowthPercent: 8,
      totalTherapists: 25,
      paidTherapists: 10,
      dailyCheckIns: dailyMetric(20),
      avgCheckInsPerUser: 2.4,
      checkInGrowthPercent: 3,
      dailyActiveUsers: 60,
      weeklyActiveUsers: 220,
      trackStats: [{ trackId: "t1", name: "Anxiety Track", enrollments: 100, completions: 60, completionRate: 60 }],
      totalModulesCompleted: 300,
      avgModulesPerUser: 2.1,
      circleStats: [{ circleId: "c1", title: "Anxiety Circle", memberCount: 10, activeCount: 9, waitlistCount: 1 }],
      totalCircleMembers: 10,
      activeCircleMembers: 9,
      dailyRiskFlags: dailyMetric(1),
      unresolvedFlags: 2,
      avgResolutionTimeHours: 5,
      flagsThisWeek: 4,
      resolvedThisWeek: 2,
      signupSources: [{ label: "google", count: 50 }, { label: "direct", count: 30 }],
      signupByProvider: [{ label: "email", count: 60 }, { label: "google", count: 20 }],
      topCampaigns: [{ label: "spring_launch", count: 15 }],
    },
    loading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

import { AnalyticsDashboard } from "../AnalyticsDashboard";

describe("AnalyticsDashboard accessibility", () => {
  it("has no axe violations with real data loaded and the advanced/clinical section expanded", async () => {
    const { container } = render(<AnalyticsDashboard />);

    await screen.findByText("spring_launch");
    fireEvent.click(screen.getByRole("button", { name: /clinical|advanced/i }));
    await waitFor(() => expect(screen.getByText("Anxiety Track")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
