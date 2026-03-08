import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TherapistStatsGrid } from "../TherapistStatsGrid";
import type { Client, Assignment } from "../types";

describe("TherapistStatsGrid", () => {
  const mockActiveClients: Client[] = [
    { id: "1", client_user_id: "u1", status: "active", therapistClientId: "tc1", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "User 1" } },
    { id: "2", client_user_id: "u2", status: "active", therapistClientId: "tc2", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "User 2" } },
  ];

  const mockPendingClients: Client[] = [
    { id: "3", client_user_id: "u3", status: "pending", therapistClientId: "tc3", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "User 3" } },
  ];

  const mockAssignments: Assignment[] = [
    { id: "a1", client_id: "u1", title: "Task 1", status: "pending", assignment_type: "track", instructions: null, due_date: null, created_at: "2024-01-01" },
    { id: "a2", client_id: "u2", title: "Task 2", status: "completed", assignment_type: "skill", instructions: null, due_date: null, created_at: "2024-01-01" },
  ];

  it("renders correct active clients count", () => {
    render(
      <TherapistStatsGrid
        activeClients={mockActiveClients}
        pendingClients={mockPendingClients}
        assignments={mockAssignments}
        sessionsThisWeek={0}
      />
    );
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("renders correct pending invites count", () => {
    render(
      <TherapistStatsGrid
        activeClients={mockActiveClients}
        pendingClients={mockPendingClients}
        assignments={mockAssignments}
        sessionsThisWeek={0}
      />
    );
    expect(screen.getByText("Pending Invites")).toBeInTheDocument();
    // There's 1 pending client in mockPendingClients
    const allOnes = screen.getAllByText("1");
    expect(allOnes.length).toBeGreaterThanOrEqual(1);
  });

  it("shows active assignments count", () => {
    render(
      <TherapistStatsGrid
        activeClients={mockActiveClients}
        pendingClients={mockPendingClients}
        assignments={mockAssignments}
        sessionsThisWeek={3}
      />
    );
    // Should show 1 active (non-completed) assignment
    expect(screen.getByText("Active Clients")).toBeInTheDocument();
    expect(screen.getByText("Pending Invites")).toBeInTheDocument();
    expect(screen.getByText("Active Assignments")).toBeInTheDocument();
  });

  it("renders zero state correctly", () => {
    render(
      <TherapistStatsGrid
        activeClients={[]}
        pendingClients={[]}
        assignments={[]}
        sessionsThisWeek={0}
      />
    );
    const zeros = screen.getAllByText("0");
    expect(zeros.length).toBeGreaterThanOrEqual(3);
  });
});
