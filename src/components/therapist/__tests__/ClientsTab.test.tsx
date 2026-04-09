import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { ClientsTab } from "../ClientsTab";
import type { Client } from "../types";

describe("ClientsTab", () => {
  const renderWithRouter = (component: React.ReactElement) => {
    return render(<BrowserRouter>{component}</BrowserRouter>);
  };

  const mockOnInviteClick = vi.fn();
  const mockOnChat = vi.fn();
  const mockOnVideo = vi.fn();
  const mockOnGeneratePrep = vi.fn();

  const defaultProps = {
    onInviteClick: mockOnInviteClick,
    onChat: mockOnChat,
    onVideo: mockOnVideo,
    onGeneratePrep: mockOnGeneratePrep,
    therapistId: "t1",
    allAssignments: [],
    prepClientId: null,
    sessionPrep: null,
    prepLoading: false,
    prepGeneratedAt: null,
    onPrepClientSelect: vi.fn(),
    onGenerateSessionPrep: vi.fn(),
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
      <ClientsTab
        activeClients={[]}
        pendingClients={[]}
        therapistId="t1"
        onInviteClick={mockOnInviteClick}
        onChat={mockOnChat}
        onVideo={mockOnVideo}
        onGeneratePrep={mockOnGeneratePrep}
      />
    );
    expect(screen.getByText("No clients yet")).toBeInTheDocument();
    expect(screen.getByText(/Invite your first client/)).toBeInTheDocument();
  });

  it("renders active clients section", () => {
    renderWithRouter(
      <ClientsTab
        activeClients={activeClients}
        pendingClients={[]}
        therapistId="t1"
        onInviteClick={mockOnInviteClick}
        onChat={mockOnChat}
        onVideo={mockOnVideo}
        onGeneratePrep={mockOnGeneratePrep}
      />
    );
    expect(screen.getByText("Active Clients (1)")).toBeInTheDocument();
  });

  it("renders pending invitations section", () => {
    renderWithRouter(
      <ClientsTab
        activeClients={[]}
        pendingClients={pendingClients}
        therapistId="t1"
        onInviteClick={mockOnInviteClick}
        onChat={mockOnChat}
        onVideo={mockOnVideo}
        onGeneratePrep={mockOnGeneratePrep}
      />
    );
    expect(screen.getByText("Pending Invitations (1)")).toBeInTheDocument();
  });

  it("calls onInviteClick when invite button clicked in empty state", () => {
    renderWithRouter(
      <ClientsTab
        activeClients={[]}
        pendingClients={[]}
        therapistId="t1"
        onInviteClick={mockOnInviteClick}
        onChat={mockOnChat}
        onVideo={mockOnVideo}
        onGeneratePrep={mockOnGeneratePrep}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: /Invite Client/i }));
    expect(mockOnInviteClick).toHaveBeenCalled();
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
      <ClientsTab
        activeClients={riskFlagClients}
        pendingClients={[]}
        therapistId="t1"
        onInviteClick={mockOnInviteClick}
        onChat={mockOnChat}
        onVideo={mockOnVideo}
        onGeneratePrep={mockOnGeneratePrep}
      />
    );
    expect(screen.getByText("Needs Attention")).toBeInTheDocument();
  });
});
