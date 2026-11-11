import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { ClientsTab } from "../ClientsTab";
import type { Client } from "../types";

describe("ClientsTab", () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
  };

  const defaultProps = {
    onInviteClick: vi.fn(),
    onChat: vi.fn(),
    onVideo: vi.fn(),
    therapistId: "t1",
    onOpenPrepInWorkspace: vi.fn(),
  };

  const activeClients: Client[] = [
    {
      id: "1", client_user_id: "u1", status: "active", therapistClientId: "tc1",
      connected_at: "2024-01-01", invited_at: "2024-01-01",
      profile: { nickname: "John Doe" }, moodTrend: "up", hasRiskFlag: false,
      assignmentCount: 2, pendingAssignments: 1,
    },
  ];

  const pendingClients: Client[] = [
    {
      id: "2", client_user_id: "u2", status: "pending", therapistClientId: "tc2",
      connected_at: null, invited_at: "2024-01-01",
      profile: { nickname: "Jane Smith" },
    },
  ];

  it("shows empty state when no clients", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={[]} pendingClients={[]} />
    );
    expect(screen.getByText("Your client workspace")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Invite Client/i })).toBeInTheDocument();
  });

  it("renders active clients section", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={activeClients} pendingClients={[]} />
    );
    expect(screen.getByText("Active Clients (1)")).toBeInTheDocument();
  });

  it("shows a quiet strip for pending invitations", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={[]} pendingClients={pendingClients} />
    );
    expect(screen.getByText("1 invitation awaiting a response")).toBeInTheDocument();
  });

  it("calls onInviteClick when invite button clicked in empty state", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={[]} pendingClients={[]} />
    );
    fireEvent.click(screen.getByRole("button", { name: /Invite Client/i }));
    expect(defaultProps.onInviteClick).toHaveBeenCalled();
  });

  it("shows risk flag section when clients have flags", () => {
    const riskFlagClients: Client[] = [
      {
        id: "3", client_user_id: "u3", status: "active", therapistClientId: "tc3",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Risk Client" }, hasRiskFlag: true,
      },
    ];

    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={riskFlagClients} pendingClients={[]} />
    );
    expect(screen.getByText("Needs attention")).toBeInTheDocument();
  });

  it("offers a low-engagement filter chip and filters the list by it", () => {
    const mixedClients: Client[] = [
      ...activeClients,
      {
        id: "4", client_user_id: "u4", status: "active", therapistClientId: "tc4",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Quiet Client" }, hasRiskFlag: false, engagementLevel: "low",
      },
    ];
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={mixedClients} pendingClients={[]} />
    );
    fireEvent.click(screen.getByRole("button", { name: /Low engagement/i }));
    expect(screen.getByText("Quiet Client")).toBeInTheDocument();
    expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
  });

  it("applies and consumes a one-shot initialMoodFilter prop (CaseloadHealth deep-link)", () => {
    const mixedClients: Client[] = [
      ...activeClients,
      {
        id: "4", client_user_id: "u4", status: "active", therapistClientId: "tc4",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Quiet Client" }, hasRiskFlag: false, engagementLevel: "low",
      },
    ];
    const onInitialMoodFilterConsumed = vi.fn();
    renderWithRouter(
      <ClientsTab
        {...defaultProps}
        activeClients={mixedClients}
        pendingClients={[]}
        initialMoodFilter="low-engagement"
        onInitialMoodFilterConsumed={onInitialMoodFilterConsumed}
      />
    );
    expect(screen.getByText("Quiet Client")).toBeInTheDocument();
    expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
    expect(onInitialMoodFilterConsumed).toHaveBeenCalledTimes(1);
  });
});
