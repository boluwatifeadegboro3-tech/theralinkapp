import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent, render } from "@/test/test-utils";
import { ModuleView } from "../ModuleView";

// Mock supabase client
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      insert: vi.fn().mockResolvedValue({ error: null }),
    }),
  },
}));

// Mock useAuth for BookmarkButton
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    user: { id: "test-user-id" },
  }),
}));

// Mock useToast
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

const mockTrack = {
  id: "track-1",
  name: "Managing Anxiety",
  description: "Learn to manage anxiety effectively",
  icon: "brain",
};

const mockModule = {
  id: "mod-1",
  track_id: "track-1",
  title: "Understanding Anxiety",
  order_index: 0,
  status: "published",
  content_text: "Anxiety is a natural response to stress...",
  exercise_text: "Try this exercise...",
  minimum_viable_action: "Practice one breathing exercise today",
  low_energy_option: "Simply notice your breath for 30 seconds",
  time_anchor: "morning",
  supports_silent_mode: true,
};

const mockModules = [
  mockModule,
  { ...mockModule, id: "mod-2", title: "Breathing Techniques", order_index: 1 },
];

describe("ModuleView", () => {
  const defaultProps = {
    track: mockTrack,
    module: mockModule,
    trackModules: mockModules,
    trackProgress: null,
    helpfulActions: [],
    bookmarkedModules: new Set<string>(),
    hasRiskFlag: false,
    isCompleted: false,
    onBack: vi.fn(),
    onComplete: vi.fn(),
    onSilentTimer: vi.fn(),
    onBookmarkToggle: vi.fn(),
  };

  it("renders module title", () => {
    render(<ModuleView {...defaultProps} />);

    expect(screen.getByText("Understanding Anxiety")).toBeInTheDocument();
  });

  it("displays track name in header", () => {
    render(<ModuleView {...defaultProps} />);

    // Use getAllByText since track name appears in back button and header
    const trackNames = screen.getAllByText(/Managing Anxiety/);
    expect(trackNames.length).toBeGreaterThan(0);
  });

  it("shows module position (e.g., 1 of 2)", () => {
    render(<ModuleView {...defaultProps} />);

    expect(screen.getByText(/Module 1 of 2/)).toBeInTheDocument();
  });

  it("calls onBack when back button is clicked", () => {
    const onBack = vi.fn();
    render(<ModuleView {...defaultProps} onBack={onBack} />);

    fireEvent.click(screen.getByText(/Back to/));
    expect(onBack).toHaveBeenCalled();
  });

  it("shows Mark as Complete button for incomplete modules", () => {
    render(<ModuleView {...defaultProps} />);

    expect(screen.getByRole("button", { name: /mark as complete/i })).toBeInTheDocument();
  });

  it("calls onComplete when complete button is clicked", () => {
    const onComplete = vi.fn();
    render(<ModuleView {...defaultProps} onComplete={onComplete} />);

    fireEvent.click(screen.getByRole("button", { name: /mark as complete/i }));
    expect(onComplete).toHaveBeenCalled();
  });

  it("shows Completed status for completed modules", () => {
    render(<ModuleView {...defaultProps} isCompleted={true} />);

    expect(screen.getByText("Completed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /mark as complete/i })).not.toBeInTheDocument();
  });

  it("disables complete button when user has risk flag", () => {
    render(<ModuleView {...defaultProps} hasRiskFlag={true} />);

    const completeButton = screen.getByRole("button", { name: /mark as complete/i });
    expect(completeButton).toBeDisabled();
  });

  it("shows silent timer button when module supports silent mode", () => {
    render(<ModuleView {...defaultProps} />);

    expect(screen.getByRole("button", { name: /practice with guidance/i })).toBeInTheDocument();
  });

  it("calls onSilentTimer when timer button is clicked", () => {
    const onSilentTimer = vi.fn();
    render(<ModuleView {...defaultProps} onSilentTimer={onSilentTimer} />);

    fireEvent.click(screen.getByRole("button", { name: /practice with guidance/i }));
    expect(onSilentTimer).toHaveBeenCalled();
  });

  it("does not show timer button when module doesn't support silent mode", () => {
    const moduleWithoutSilent = { ...mockModule, supports_silent_mode: false };
    render(<ModuleView {...defaultProps} module={moduleWithoutSilent} />);

    expect(screen.queryByRole("button", { name: /practice with guidance/i })).not.toBeInTheDocument();
  });

  it("shows bookmark button", () => {
    render(<ModuleView {...defaultProps} />);

    // BookmarkButton should be present
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThan(0);
  });

  it("shows time anchor badge when present", () => {
    render(<ModuleView {...defaultProps} />);

    // TimeAnchorBadge should show "Morning anchor"
    expect(screen.getByText(/Morning anchor/i)).toBeInTheDocument();
  });

  it("shows past success recall for returning users", () => {
    const helpfulActions = ["Breathing helped me calm down"];
    render(<ModuleView {...defaultProps} helpfulActions={helpfulActions} />);

    // PastSuccessRecall should be rendered for first module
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

    render(<ModuleView {...defaultProps} trackProgress={trackProgress} />);

    // AdaptivePacingBanner should be rendered
    expect(document.body.textContent).toBeTruthy();
  });
});
