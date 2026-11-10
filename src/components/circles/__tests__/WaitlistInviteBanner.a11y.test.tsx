import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { WaitlistInviteBanner } from "../WaitlistInviteBanner";
import type { Circle, WaitlistInvite } from "../types";

const invite: WaitlistInvite = {
  id: "inv1",
  circle_id: "circle-1",
  user_id: "u1",
  invited_at: new Date().toISOString(),
  status: "pending",
  expires_at: new Date(Date.now() + 3600000).toISOString(),
};

const circles: Circle[] = [
  {
    id: "circle-1",
    title: "Anxiety Support",
    topic: "anxiety",
    description: null,
    max_size: 10,
    day_of_week: 1,
    start_time: "18:00",
    schedule_text: null,
    circle_label: "A",
    timezone: "UTC",
    agenda_template_id: null,
  },
];

describe("WaitlistInviteBanner accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <WaitlistInviteBanner invite={invite} circles={circles} loading={false} onAccept={vi.fn()} onDecline={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: /accept/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
