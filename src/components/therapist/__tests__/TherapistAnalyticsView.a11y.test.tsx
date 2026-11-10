import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { TherapistAnalyticsView } from "../TherapistAnalyticsView";
import type { Client, Assignment } from "../types";

const clients: Client[] = [
  {
    id: "1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    hasRiskFlag: true,
    moodTrend: "down",
    engagementLevel: "high",
    lastCheckIn: { mood_int: 5, stress_int: 5, created_at: new Date().toISOString() },
  },
];

const assignments: Assignment[] = [
  {
    id: "a1",
    client_id: "u1",
    assignment_type: "worksheet",
    title: "Thought record",
    instructions: null,
    due_date: null,
    status: "completed",
    created_at: new Date().toISOString(),
  },
];

describe("TherapistAnalyticsView accessibility", () => {
  it("has no axe violations with caseload metrics, no-show rate and health bars shown", async () => {
    const { container } = render(
      <TherapistAnalyticsView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={4}
        noShowRate={10}
      />,
    );
    expect(screen.getByText(/mood trending up/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
