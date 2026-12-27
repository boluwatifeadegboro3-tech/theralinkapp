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
    fireEvent.click(screen.getByRole("button", { name: /^Quiet/i, pressed: false }));
    expect(screen.getByText("Quiet Client")).toBeInTheDocument();
    expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
  });

  it("sorts by last-active by default and supports switching to name (A-Z)", () => {
    const sortTestClients: Client[] = [
      {
        id: "sa", client_user_id: "ua", status: "active", therapistClientId: "tca",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Amir" }, hasRiskFlag: false,
        lastCheckIn: { mood_int: 5, stress_int: 4, created_at: "2024-01-02T00:00:00.000Z" },
      },
      {
        id: "sz", client_user_id: "uz", status: "active", therapistClientId: "tcz",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Zara" }, hasRiskFlag: false,
        lastCheckIn: { mood_int: 5, stress_int: 4, created_at: "2024-06-01T00:00:00.000Z" },
      },
    ];
    const { container } = renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={sortTestClients} pendingClients={[]} />
    );

    // Default sort is last-active, most recent first: Zara checked in far
    // more recently than Amir, so Zara's card renders first.
    const defaultOrder = container.textContent || "";
    expect(defaultOrder.indexOf("Zara")).toBeLessThan(defaultOrder.indexOf("Amir"));

    fireEvent.click(screen.getByRole("combobox", { name: /sort clients by/i }));
    fireEvent.click(screen.getByRole("option", { name: /^Name/i }));

    const nameOrder = container.textContent || "";
    expect(nameOrder.indexOf("Amir")).toBeLessThan(nameOrder.indexOf("Zara"));
  });

  it("offers a risk-severity sort that tie-breaks risk-flagged clients by name", () => {
    const riskSortClients: Client[] = [
      {
        id: "r1", client_user_id: "ur1", status: "active", therapistClientId: "tcr1",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Zara" }, hasRiskFlag: true,
        lastCheckIn: { mood_int: 5, stress_int: 4, created_at: "2024-06-01T00:00:00.000Z" },
      },
      {
        id: "r2", client_user_id: "ur2", status: "active", therapistClientId: "tcr2",
        connected_at: "2024-01-01", invited_at: "2024-01-01",
        profile: { nickname: "Amir" }, hasRiskFlag: true,
        lastCheckIn: { mood_int: 5, stress_int: 4, created_at: "2024-01-02T00:00:00.000Z" },
      },
    ];
    const { container } = renderWithRouter(
      <ClientsTab {...defaultProps} activeClients={riskSortClients} pendingClients={[]} />
    );

    // Default last-active: Zara (more recent check-in) before Amir.
    const defaultOrder = container.textContent || "";
    expect(defaultOrder.indexOf("Zara")).toBeLessThan(defaultOrder.indexOf("Amir"));

    fireEvent.click(screen.getByRole("combobox", { name: /sort clients by/i }));
    fireEvent.click(screen.getByRole("option", { name: /Risk severity/i }));

    // Risk-severity sort tie-breaks risk-flagged clients by name: Amir before Zara.
    const riskOrder = container.textContent || "";
    expect(riskOrder.indexOf("Amir")).toBeLessThan(riskOrder.indexOf("Zara"));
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
