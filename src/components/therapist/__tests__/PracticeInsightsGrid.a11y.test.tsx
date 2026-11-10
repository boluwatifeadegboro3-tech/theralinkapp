import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { PracticeInsightsGrid } from "../PracticeInsightsGrid";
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
  },
  {
    id: "2",
    client_user_id: "u2",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Alex" },
    moodTrend: "up",
    lastCheckIn: { mood_int: 7, stress_int: 3, created_at: new Date().toISOString() },
  },
];
const assignments: Assignment[] = [
  { id: "a1", client_id: "u1", assignment_type: "worksheet", title: "T", instructions: null, due_date: null, status: "completed", created_at: new Date().toISOString() },
  { id: "a2", client_id: "u2", assignment_type: "worksheet", title: "T2", instructions: null, due_date: null, status: "pending", created_at: new Date().toISOString() },
];

describe("PracticeInsightsGrid accessibility", () => {
  it("has no axe violations with clients needing attention and a view-clients action", async () => {
    const { container } = render(
      <PracticeInsightsGrid clients={clients} assignments={assignments} onViewClients={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: /view clients/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
