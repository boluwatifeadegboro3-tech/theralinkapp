import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter, MemoryRouter, useLocation } from "react-router-dom";

vi.mock("@/hooks/useSafetySteps", () => ({ useSafetySteps: () => false }));
vi.mock("../ImportClientsDialog", () => ({
  ImportClientsDialog: ({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) =>
    open ? <div role="dialog" aria-label="Import clients"><button onClick={() => onOpenChange(false)}>Close import</button></div> : null,
}));

function Where() { const l = useLocation(); return <span data-testid="search">{l.search}</span>; }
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
      profile: { nickname: "John Doe" }, hasRiskFlag: false,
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
    expect(screen.getByText("No clients yet")).toBeInTheDocument();
    for (const name of [/Invite by email/i, /Share your invite link/i, /Import a list/i]) expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });

  it("renders active clients section", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={activeClients} pendingClients={[]} />
    );
    expect(screen.getByRole("heading", { name: /Active Clients/i })).toBeInTheDocument();
  });

  it("keeps the ways to add someone behind the one Add button", () => {
    renderWithRouter(<ClientsTab {...defaultProps} activeClients={activeClients} pendingClients={[]} />);
    expect(screen.queryByRole("button", { name: /Import a list/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Add$/ }));
    for (const name of [/Invite by email/i, /Share your invite link/i, /Import a list/i]) expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });

  it("shows a quiet strip for pending invitations", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={[]} pendingClients={pendingClients} />
    );
    expect(screen.getByText("1 invitation awaiting a response")).toBeInTheDocument();
  });

  it("does not count an accepted invitation as waiting", () => {
    const row = { id: "i1", invited_email: "a@example.com", status: "accepted", expires_at: "2099-01-01T00:00:00Z", created_at: "2026-12-23T00:00:00Z", message: null };
    renderWithRouter(<ClientsTab {...defaultProps} activeClients={activeClients} pendingClients={[]} pendingInvitations={[row]} />);
    expect(screen.queryByText(/awaiting a response/)).not.toBeInTheDocument();
  });

  it("calls onInviteClick when invite button clicked in empty state", () => {
    renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={[]} pendingClients={[]} />
    );
    fireEvent.click(screen.getByRole("button", { name: /Invite by email/i }));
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
    expect(screen.getByRole("button", { name: "Needs you · 1" })).toBeInTheDocument();
    expect(screen.getByText("Safety flag")).toBeInTheDocument();
  });

  it("filters to the people who need the therapist and says why, never for low check-ins", () => {
    const person = (id: string, nickname: string, extra: Partial<Client> = {}): Client => ({ ...activeClients[0], id, client_user_id: `u${id}`, therapistClientId: `tc${id}`, profile: { nickname }, ...extra });
    renderWithRouter(
      <ClientsTab {...defaultProps} pendingClients={[]} activeClients={[
        person("5", "Quiet Client", { engagementLevel: "low", nextSessionAt: null }),
        person("6", "Waiting Client", { waitingSince: "2024-01-02T10:00:00", nextSessionAt: null }),
      ]} />
    );
    expect(screen.getAllByText("No session booked yet")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Needs you · 1", pressed: false }));
    expect(screen.getByText("Waiting for your reply since 2 Jan")).toBeInTheDocument();
    expect(screen.queryByText("Quiet Client")).not.toBeInTheDocument();
  });

  it("lists whoever is seen soonest first, then by name", () => {
    const person = (id: string, nickname: string, nextSessionAt: string | null): Client => ({ ...activeClients[0], id, client_user_id: `u${id}`, therapistClientId: `tc${id}`, profile: { nickname }, nextSessionAt });
    const { container } = renderWithRouter(
      <ClientsTab {...defaultProps} pendingClients={[]} activeClients={[
        person("1", "Zara", null), person("2", "Amir", null), person("3", "Noor", "2099-02-01T10:00:00"), person("4", "Theo", "2099-01-01T10:00:00"),
      ]} />
    );
    const text = container.textContent || "";
    const order = ["Theo", "Noor", "Amir", "Zara"].map((n) => text.indexOf(n));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });


  it("opens the import window from ?import=1 once, and clears the link on close", () => {
    render(
      <MemoryRouter initialEntries={["/therapist?import=1"]}>
        <ClientsTab {...defaultProps} activeClients={[]} pendingClients={[]} />
        <Where />
      </MemoryRouter>,
    );
    expect(screen.getByRole("dialog", { name: "Import clients" })).toBeInTheDocument();
    fireEvent.click(screen.getByText("Close import"));
    expect(screen.queryByRole("dialog", { name: "Import clients" })).not.toBeInTheDocument();
    expect(screen.getByTestId("search").textContent).toBe("");
  });
});
