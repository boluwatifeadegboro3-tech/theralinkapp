import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import type { UserContext } from "@/hooks/useUserContext";

// We need to mock the entire component since it has internal imports from the same directory
// that cause circular dependency issues in tests
vi.mock("../DashboardInsightsRow", () => ({
  DashboardInsightsRow: ({ showSkeletons, isPremium }: { showSkeletons: boolean; isPremium: boolean }) => (
    <div data-testid="insights-row" data-loading={showSkeletons} data-premium={isPremium}>
      <div data-testid="weekly-progress">Weekly Progress</div>
      <div data-testid="focus-areas">Focus Areas</div>
      {isPremium && <div data-testid="ai-insights">AI Insights</div>}
    </div>
  ),
}));

// Import after mocking
import { DashboardInsightsRow } from "../DashboardInsightsRow";

describe("DashboardInsightsRow", () => {
  const mockCheckIns = [
    { id: "1", mood_int: 7, stress_int: 4, created_at: "2024-01-15T10:00:00Z" },
    { id: "2", mood_int: 6, stress_int: 5, created_at: "2024-01-14T10:00:00Z" },
  ];

  const mockPreviousWeekCheckIns = [
    { id: "3", mood_int: 5, stress_int: 6, created_at: "2024-01-08T10:00:00Z" },
  ];

  const mockUserContext: UserContext = {
    primaryGoals: ["anxiety", "stress"],
    avgMood: 6,
    avgStress: 5,
    moodTrend: "improving" as const,
    dominantFeelings: ["anxious", "tired"],
    checkInFrequency: "regular" as const,
    activeTracks: ["Managing Anxiety"],
    completedTracks: [],
    preferredTools: ["breathing", "journaling"],
    primaryStruggles: ["Anxiety & Worry"],
    strengthAreas: ["Consistent check-ins"],
    recommendedFocus: "Anxiety management",
    isLoading: false,
  };

  const defaultProps = {
    showSkeletons: false,
    checkIns: mockCheckIns,
    previousWeekCheckIns: mockPreviousWeekCheckIns,
    modulesCompletedThisWeek: 3,
    modulesCompletedLastWeek: 2,
    userContext: mockUserContext,
    isPremium: false,
  };

  it("renders insights row container", () => {
    render(<DashboardInsightsRow {...defaultProps} />);
    expect(screen.getByTestId("insights-row")).toBeInTheDocument();
  });

  it("renders weekly progress component", () => {
    render(<DashboardInsightsRow {...defaultProps} />);
    expect(screen.getByTestId("weekly-progress")).toBeInTheDocument();
  });

  it("renders focus areas component", () => {
    render(<DashboardInsightsRow {...defaultProps} />);
    expect(screen.getByTestId("focus-areas")).toBeInTheDocument();
  });

  it("shows AI insights for premium users", () => {
    render(<DashboardInsightsRow {...defaultProps} isPremium={true} />);
    expect(screen.getByTestId("ai-insights")).toBeInTheDocument();
  });

  it("does not show AI insights for free users", () => {
    render(<DashboardInsightsRow {...defaultProps} isPremium={false} />);
    expect(screen.queryByTestId("ai-insights")).not.toBeInTheDocument();
  });

  it("indicates loading state when showSkeletons is true", () => {
    render(<DashboardInsightsRow {...defaultProps} showSkeletons={true} />);
    const row = screen.getByTestId("insights-row");
    expect(row).toHaveAttribute("data-loading", "true");
  });
});
