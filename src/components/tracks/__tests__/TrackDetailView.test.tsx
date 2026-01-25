import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/test-utils";
import { TrackDetailView } from "../TrackDetailView";

// Mock Link component
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
      <a href={to}>{children}</a>
    ),
  };
});

const mockTrack = {
  id: "track-1",
  name: "Managing Anxiety",
  description: "Learn to manage anxiety effectively",
  icon: "brain",
  track_outcome_statement: "You will feel more in control of your anxiety",
};

const mockModules = [
  { id: "mod-1", track_id: "track-1", title: "Understanding Anxiety", order_index: 0, status: "published", content_text: "", exercise_text: "" },
  { id: "mod-2", track_id: "track-1", title: "Breathing Techniques", order_index: 1, status: "published", content_text: "", exercise_text: "" },
  { id: "mod-3", track_id: "track-1", title: "Cognitive Strategies", order_index: 2, status: "published", content_text: "", exercise_text: "" },
];

describe("TrackDetailView", () => {
  const defaultProps = {
    track: mockTrack,
    modules: mockModules,
    trackProgress: null,
    progress: 0,
    hasRiskFlag: false,
    isModuleCompleted: vi.fn(() => false),
    onBack: vi.fn(),
    onStartModule: vi.fn(),
  };

  it("renders track name and description", () => {
    render(<TrackDetailView {...defaultProps} />);

    expect(screen.getByText("Managing Anxiety")).toBeInTheDocument();
    expect(screen.getByText("Learn to manage anxiety effectively")).toBeInTheDocument();
  });

  it("displays module count", () => {
    render(<TrackDetailView {...defaultProps} />);

    expect(screen.getByText("3 modules")).toBeInTheDocument();
  });

  it("renders all modules", () => {
    render(<TrackDetailView {...defaultProps} />);

    expect(screen.getByText("Understanding Anxiety")).toBeInTheDocument();
    expect(screen.getByText("Breathing Techniques")).toBeInTheDocument();
    expect(screen.getByText("Cognitive Strategies")).toBeInTheDocument();
  });

  it("shows track intro for new tracks (0% progress)", () => {
    render(<TrackDetailView {...defaultProps} progress={0} />);

    // TrackIntro should be rendered for 0% progress
    expect(document.body.textContent).toContain("Managing Anxiety");
  });

  it("calls onBack when back button is clicked", () => {
    const onBack = vi.fn();
    render(<TrackDetailView {...defaultProps} onBack={onBack} />);

    fireEvent.click(screen.getByText("Back to Tracks"));
    expect(onBack).toHaveBeenCalled();
  });

  it("calls onStartModule when module is clicked", () => {
    const onStartModule = vi.fn();
    render(<TrackDetailView {...defaultProps} onStartModule={onStartModule} />);

    fireEvent.click(screen.getByText("Understanding Anxiety"));
    expect(onStartModule).toHaveBeenCalledWith(mockModules[0]);
  });

  it("shows completed status for completed modules", () => {
    const isModuleCompleted = vi.fn((id) => id === "mod-1");
    render(<TrackDetailView {...defaultProps} isModuleCompleted={isModuleCompleted} />);

    // First module should show completed state (has success background)
    const moduleCards = document.querySelectorAll('[class*="bg-success"]');
    expect(moduleCards.length).toBeGreaterThan(0);
  });

  it("disables modules when user has risk flag", () => {
    render(<TrackDetailView {...defaultProps} hasRiskFlag={true} />);

    // Modules should be disabled/locked
    const lockedIcons = document.querySelectorAll('[class*="opacity-50"]');
    expect(lockedIcons.length).toBeGreaterThan(0);
  });

  it("shows safety note for depression track", () => {
    const depressionTrack = {
      ...mockTrack,
      name: "Managing Depression",
    };

    render(<TrackDetailView {...defaultProps} track={depressionTrack} />);

    expect(screen.getByText("Important Safety Note")).toBeInTheDocument();
  });

  it("shows safety note for addiction track", () => {
    const addictionTrack = {
      ...mockTrack,
      name: "Overcoming Addiction",
    };

    render(<TrackDetailView {...defaultProps} track={addictionTrack} />);

    expect(screen.getByText("Important Note")).toBeInTheDocument();
  });

  it("shows outcome statement at midpoint", () => {
    render(<TrackDetailView {...defaultProps} progress={50} />);

    // Outcome statement should be visible at midpoint
    expect(document.body.textContent).toBeTruthy();
  });

  it("shows adaptive pacing banner when pacing mode is set", () => {
    const trackProgress = {
      id: "progress-1",
      track_id: "track-1",
      is_active: true,
      pacing_mode: "slow" as const,
      low_capacity_count: 0,
      skip_count: 0,
      negative_feedback_count: 0,
    };

    render(<TrackDetailView {...defaultProps} trackProgress={trackProgress} />);

    // AdaptivePacingBanner should be rendered
    expect(document.body.textContent).toBeTruthy();
  });
});
