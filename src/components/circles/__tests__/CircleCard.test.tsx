import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/test-utils";
import { CircleCard } from "../CircleCard";

const mockCircle = {
  id: "circle-1",
  title: "Anxiety Support",
  topic: "anxiety",
  description: "A supportive group for anxiety",
  max_size: 10,
  day_of_week: 1,
  start_time: "18:00",
  schedule_text: "Mondays at 6 PM",
  circle_label: "A",
  timezone: "UTC",
  agenda_template_id: null,
};

describe("CircleCard", () => {
  const defaultProps = {
    circle: mockCircle,
    memberStatus: null,
    memberCount: 5,
    meetingLink: null,
    hasRiskFlag: false,
    hasActiveCircle: false,
    isTopicFull: false,
    loading: false,
    reportDialogOpen: false,
    reportingCircle: null,
    reportType: "",
    reportNotes: "",
    onJoin: vi.fn(),
    onLeave: vi.fn(),
    onReportDialogChange: vi.fn(),
    onReportTypeChange: vi.fn(),
    onReportNotesChange: vi.fn(),
    onSubmitReport: vi.fn(),
  };

  it("renders circle title and schedule", () => {
    render(<CircleCard {...defaultProps} />);

    expect(screen.getByText(/Anxiety Support/)).toBeInTheDocument();
    expect(screen.getByText(/Monday/)).toBeInTheDocument();
  });

  it("displays member count", () => {
    render(<CircleCard {...defaultProps} />);

    expect(screen.getByText("5/10")).toBeInTheDocument();
  });

  it("shows spots remaining", () => {
    render(<CircleCard {...defaultProps} />);

    expect(screen.getByText("5 spots left")).toBeInTheDocument();
  });

  it("shows 1 spot left when only one spot remains", () => {
    render(<CircleCard {...defaultProps} memberCount={9} />);

    expect(screen.getByText("1 spot left")).toBeInTheDocument();
  });

  it("shows Full badge when circle is at capacity", () => {
    render(<CircleCard {...defaultProps} memberCount={10} />);

    expect(screen.getByText("Full")).toBeInTheDocument();
  });

  it("shows Join button for non-members", () => {
    render(<CircleCard {...defaultProps} />);

    expect(screen.getByRole("button", { name: /join/i })).toBeInTheDocument();
  });

  it("calls onJoin when Join button is clicked", () => {
    const onJoin = vi.fn();
    render(<CircleCard {...defaultProps} onJoin={onJoin} />);

    fireEvent.click(screen.getByRole("button", { name: /join/i }));
    expect(onJoin).toHaveBeenCalled();
  });

  it("shows Join Waitlist button when every circle on the topic is full", () => {
    render(<CircleCard {...defaultProps} memberCount={10} isTopicFull />);

    expect(screen.getByRole("button", { name: /join waitlist/i })).toBeInTheDocument();
  });

  it("shows Member badge and controls for active members", () => {
    render(<CircleCard {...defaultProps} memberStatus="active" />);

    expect(screen.getByText("Member")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /leave/i })).toBeInTheDocument();
  });

  it("shows Join Meeting button for members when meeting link exists", () => {
    render(<CircleCard {...defaultProps} memberStatus="active" meetingLink="https://meet.example.com" />);

    expect(screen.getByRole("button", { name: /join meeting/i })).toBeInTheDocument();
  });

  it("calls onLeave when Leave button is clicked", () => {
    const onLeave = vi.fn();
    render(<CircleCard {...defaultProps} memberStatus="active" onLeave={onLeave} />);

    fireEvent.click(screen.getByRole("button", { name: /leave/i }));
    expect(onLeave).toHaveBeenCalled();
  });

  it("shows On Waitlist badge for waitlisted users", () => {
    render(<CircleCard {...defaultProps} memberStatus="waitlist" />);

    expect(screen.getByText("On Waitlist")).toBeInTheDocument();
  });

  it("disables Join button when user has risk flag", () => {
    render(<CircleCard {...defaultProps} hasRiskFlag={true} />);

    expect(screen.getByRole("button", { name: /join/i })).toBeDisabled();
  });

  it("shows reduced opacity when user has risk flag", () => {
    const { container } = render(<CircleCard {...defaultProps} hasRiskFlag={true} />);

    expect(container.querySelector(".opacity-50")).toBeInTheDocument();
  });

  it("disables buttons when loading", () => {
    render(<CircleCard {...defaultProps} memberStatus="active" loading={true} />);

    expect(screen.getByRole("button", { name: /leave/i })).toBeDisabled();
  });

  it("shows report dialog trigger for members", () => {
    render(<CircleCard {...defaultProps} memberStatus="active" />);

    // Report button (AlertTriangle icon) should be present
    const buttons = screen.getAllByRole("button");
    expect(buttons.length).toBeGreaterThanOrEqual(2);
  });

  it("formats time correctly", () => {
    render(<CircleCard {...defaultProps} />);

    // 18:00 should be formatted as 6:00 PM
    expect(screen.getByText(/6:00 PM/)).toBeInTheDocument();
  });
});
