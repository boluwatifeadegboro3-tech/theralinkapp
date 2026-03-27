import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TherapistStatsGrid } from "../TherapistStatsGrid";
import type { Client } from "../types";

describe("TherapistStatsGrid", () => {
  const mockActiveClients: Client[] = [
    { id: "1", client_user_id: "u1", status: "active", therapistClientId: "tc1", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "User 1" }, engagementLevel: "high", moodTrend: "up" },
    { id: "2", client_user_id: "u2", status: "active", therapistClientId: "tc2", connected_at: null, invited_at: "2024-01-01", profile: { nickname: "User 2" }, engagementLevel: "medium", moodTrend: "stable" },
  ];

  it("renders correct active clients count", () => {
    render(<TherapistStatsGrid activeClients={mockActiveClients} />);
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("shows Active Clients label", () => {
    render(<TherapistStatsGrid activeClients={mockActiveClients} />);
    expect(screen.getByText("Active Clients")).toBeInTheDocument();
  });

  it("shows Needs Attention label", () => {
    render(<TherapistStatsGrid activeClients={mockActiveClients} />);
    expect(screen.getByText("Needs Attention")).toBeInTheDocument();
  });

  it("renders zero state correctly", () => {
    render(<TherapistStatsGrid activeClients={[]} />);
    const zeros = screen.getAllByText("0");
    expect(zeros.length).toBeGreaterThanOrEqual(2);
  });
});
