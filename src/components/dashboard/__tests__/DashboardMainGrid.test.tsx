import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@/test/test-utils";
import { DashboardMainGrid } from "../DashboardMainGrid";

// Mock child components
vi.mock("../DailyCheckInCard", () => ({
  DailyCheckInCard: ({ todayCheckedIn }: { todayCheckedIn: boolean }) => (
    <div data-testid="daily-checkin" data-checked={todayCheckedIn}>Check-In Card</div>
  ),
}));

vi.mock("../GuidedTracksCard", () => ({
  GuidedTracksCard: () => <div data-testid="guided-tracks">Tracks Card</div>,
}));

vi.mock("../PeerCirclesCard", () => ({
  PeerCirclesCard: () => <div data-testid="peer-circles">Circles Card</div>,
}));

vi.mock("@/components/achievements/AchievementsList", () => ({
  AchievementsList: ({ showAll, maxItems }: { showAll: boolean; maxItems: number }) => (
    <div data-testid="achievements" data-showall={showAll} data-max={maxItems}>
      Achievements
    </div>
  ),
}));

vi.mock("@/components/dashboard", () => ({
  TrendChart: () => <div data-testid="trend-chart">Trend Chart</div>,
  TrendChartSkeleton: () => <div data-testid="trend-skeleton">Loading...</div>,
}));

describe("DashboardMainGrid", () => {
  const defaultProps = {
    showSkeletons: false,
    todayCheckedIn: false,
    hasRiskFlag: false,
    checkIns: [],
    previousWeekCheckIns: [],
    isPremium: false,
    recommendations: [],
    tracks: [],
  };

  it("renders all main dashboard cards", () => {
    render(<DashboardMainGrid {...defaultProps} />);
    
    expect(screen.getByTestId("daily-checkin")).toBeInTheDocument();
    expect(screen.getByTestId("guided-tracks")).toBeInTheDocument();
    expect(screen.getByTestId("peer-circles")).toBeInTheDocument();
    expect(screen.getByTestId("achievements")).toBeInTheDocument();
  });

  it("shows trend chart when not loading", () => {
    render(<DashboardMainGrid {...defaultProps} showSkeletons={false} />);
    expect(screen.getByTestId("trend-chart")).toBeInTheDocument();
  });

  it("shows skeleton when loading", () => {
    render(<DashboardMainGrid {...defaultProps} showSkeletons={true} />);
    expect(screen.getByTestId("trend-skeleton")).toBeInTheDocument();
  });

  it("uses responsive grid layout", () => {
    const { container } = render(<DashboardMainGrid {...defaultProps} />);
    const grid = container.firstChild as HTMLElement;
    expect(grid.className).toMatch(/grid/);
    expect(grid.className).toMatch(/md:grid-cols-2|lg:grid-cols-3/);
  });

  it("passes todayCheckedIn to DailyCheckInCard", () => {
    render(<DashboardMainGrid {...defaultProps} todayCheckedIn={true} />);
    const checkInCard = screen.getByTestId("daily-checkin");
    expect(checkInCard).toHaveAttribute("data-checked", "true");
  });

  it("limits achievements to 6 items", () => {
    render(<DashboardMainGrid {...defaultProps} />);
    const achievements = screen.getByTestId("achievements");
    expect(achievements).toHaveAttribute("data-max", "6");
    expect(achievements).toHaveAttribute("data-showall", "false");
  });

  it("renders trend chart spanning multiple columns", () => {
    const { container } = render(<DashboardMainGrid {...defaultProps} />);
    const trendContainer = container.querySelector('[class*="col-span"]');
    expect(trendContainer).toBeInTheDocument();
  });
});
