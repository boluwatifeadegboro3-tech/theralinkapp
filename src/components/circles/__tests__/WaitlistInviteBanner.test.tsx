import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/test-utils";
import { WaitlistInviteBanner } from "../WaitlistInviteBanner";

const mockInvite = {
  id: "invite-1",
  circle_id: "circle-1",
  user_id: "user-1",
  invited_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(), // 12 hours from now
  status: "pending",
};

const mockCircles = [
  {
    id: "circle-1",
    title: "Anxiety Support",
    topic: "anxiety",
    description: "A supportive group",
    max_size: 10,
    day_of_week: 1,
    start_time: "18:00",
    schedule_text: "Mondays at 6 PM",
    circle_label: "A",
    timezone: "UTC",
    agenda_template_id: null,
  },
];

describe("WaitlistInviteBanner", () => {
  const defaultProps = {
    invite: mockInvite,
    circles: mockCircles,
    loading: false,
    onAccept: vi.fn(),
    onDecline: vi.fn(),
  };

  it("renders spot notification message", () => {
    render(<WaitlistInviteBanner {...defaultProps} />);

    expect(screen.getByText("A spot has opened up!")).toBeInTheDocument();
  });

  it("displays circle name", () => {
    render(<WaitlistInviteBanner {...defaultProps} />);

    expect(screen.getByText(/Anxiety Support/)).toBeInTheDocument();
  });

  it("shows Accept & Join button", () => {
    render(<WaitlistInviteBanner {...defaultProps} />);

    expect(screen.getByRole("button", { name: /accept & join/i })).toBeInTheDocument();
  });

  it("shows Decline button", () => {
    render(<WaitlistInviteBanner {...defaultProps} />);

    expect(screen.getByRole("button", { name: /decline/i })).toBeInTheDocument();
  });

  it("calls onAccept when Accept button is clicked", () => {
    const onAccept = vi.fn();
    render(<WaitlistInviteBanner {...defaultProps} onAccept={onAccept} />);

    fireEvent.click(screen.getByRole("button", { name: /accept & join/i }));
    expect(onAccept).toHaveBeenCalled();
  });

  it("calls onDecline when Decline button is clicked", () => {
    const onDecline = vi.fn();
    render(<WaitlistInviteBanner {...defaultProps} onDecline={onDecline} />);

    fireEvent.click(screen.getByRole("button", { name: /decline/i }));
    expect(onDecline).toHaveBeenCalled();
  });

  it("shows time remaining", () => {
    render(<WaitlistInviteBanner {...defaultProps} />);

    // Should show hours remaining
    expect(screen.getByText(/remaining/i)).toBeInTheDocument();
  });

  it("disables buttons when loading", () => {
    render(<WaitlistInviteBanner {...defaultProps} loading={true} />);

    expect(screen.getByRole("button", { name: /accept & join/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /decline/i })).toBeDisabled();
  });

  it("shows expired message for expired invites", () => {
    const expiredInvite = {
      ...mockInvite,
      expires_at: new Date(Date.now() - 1000).toISOString(), // 1 second ago
    };

    render(<WaitlistInviteBanner {...defaultProps} invite={expiredInvite} />);

    expect(screen.getByText("Expired")).toBeInTheDocument();
  });

  it("displays fallback text when circle not found", () => {
    const unknownCircleInvite = {
      ...mockInvite,
      circle_id: "unknown-circle",
    };

    render(<WaitlistInviteBanner {...defaultProps} invite={unknownCircleInvite} circles={[]} />);

    expect(screen.getByText(/A circle/)).toBeInTheDocument();
  });
});
