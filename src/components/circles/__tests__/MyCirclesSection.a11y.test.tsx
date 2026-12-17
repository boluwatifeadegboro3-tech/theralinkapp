import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { MyCirclesSection } from "../MyCirclesSection";
import type { Circle, CircleMember } from "../types";

const circles: Circle[] = [
  {
    id: "circle-1",
    title: "Anxiety Support",
    topic: "anxiety",
    description: "A supportive group",
    max_size: 10,
    day_of_week: 1,
    start_time: "18:00",
    schedule_text: null,
    circle_label: "A",
    timezone: "UTC",
    agenda_template_id: null,
  },
];

const memberships: CircleMember[] = [
  { id: "m1", circle_id: "circle-1", user_id: "u1", status: "active" },
];

describe("MyCirclesSection accessibility", () => {
  it("has no axe violations with an active membership and a meeting link showing", async () => {
    const { container } = render(
      <MyCirclesSection
        memberships={memberships}
        circles={circles}
        meetingLinks={{ "circle-1": "https://meet.example.com/x" }}
        loading={false}
        onLeave={vi.fn()}
      />,
    );
    expect(screen.getByRole("link", { name: /join session/i })).toBeInTheDocument();
    expect(screen.getByText(/Next session:/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Anxiety · Mondays" })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
