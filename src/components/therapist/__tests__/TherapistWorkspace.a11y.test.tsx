import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/useVideoSessions", () => ({
  useVideoSessions: () => ({ sessions: [], getJoinUrl: vi.fn(), refetch: vi.fn() }),
}));
vi.mock("@/components/communication", () => ({
  ScheduleVideoModal: () => null,
  ChatWindow: () => <div data-testid="chat-window" />,
}));
vi.mock("../TreatmentPlanEditor", () => ({ TreatmentPlanEditor: () => <div data-testid="treatment-plan" /> }));
vi.mock("../SessionNotesEditor", () => ({ SessionNotesEditor: () => <div data-testid="notes-editor" /> }));
vi.mock("../SessionNotesHistory", () => ({ SessionNotesHistory: () => <div data-testid="notes-history" /> }));
vi.mock("../SessionPrepTab", () => ({ SessionPrepTab: () => <div data-testid="prep-tab" /> }));
vi.mock("../BetweenSessionActivity", () => ({ BetweenSessionActivity: () => <div data-testid="between-session" /> }));
vi.mock("@/components/session/SessionAgenda", () => ({ SessionAgenda: () => <div data-testid="agenda" /> }));
vi.mock("@/components/coping/CopingPlanEditor", () => ({ CopingPlanEditor: () => <div data-testid="coping-plan" /> }));
vi.mock("../WorkspaceClinicalContext", () => ({ WorkspaceClinicalContext: () => <div data-testid="clinical-context" /> }));
vi.mock("../PerClientMessagingToggle", () => ({ PerClientMessagingToggle: () => null }));
vi.mock("../SessionChargesCard", () => ({ SessionChargesCard: () => <div data-testid="session-charges" /> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (fn: string) => Promise.resolve({ data: fn === "count_new_shared_entries_for_therapist" ? 3 : null, error: null }),
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { details: { goals: [], milestones: [] } }, error: null }) }) }),
      update: () => ({ eq: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }) }),
    }),
  },
}));

import { TherapistWorkspace } from "../TherapistWorkspace";
import type { Client, Assignment } from "../types";

const clients: Client[] = [
  {
    id: "c1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    therapistClientId: "tc-1",
  },
];
const assignments: Assignment[] = [];

describe("TherapistWorkspace accessibility", () => {
  it("keeps the Plan to the plans and the intake, with no axe violations", async () => {
    const { container } = render(
      <TherapistWorkspace
        activeClients={clients}
        onNavigate={vi.fn()}
        initialTab="plan"
        allAssignments={assignments}
        prepClientId={null}
        sessionPrep={null}
        prepLoading={false}
        prepGeneratedAt={null}
        onPrepClientSelect={vi.fn()}
        onGenerateSessionPrep={vi.fn()}
      />,
    );
    expect(await screen.findByTestId("treatment-plan")).toBeInTheDocument();
    expect(screen.getByTestId("coping-plan")).toBeInTheDocument();
    expect(screen.getByTestId("clinical-context")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/record a milestone/i)).toBeNull();
    expect(screen.queryByText(/private notes/i)).toBeNull();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("shows six sections, with Before the session on its own, and opens the conversation from Message, with no axe violations", async () => {
    const onMessage = vi.fn();
    const { container } = render(
      <TherapistWorkspace
        activeClients={clients}
        onNavigate={vi.fn()}
        onMessage={onMessage}
        allAssignments={assignments}
        prepClientId={null}
        sessionPrep={null}
        prepLoading={false}
        prepGeneratedAt={null}
        onPrepClientSelect={vi.fn()}
        onGenerateSessionPrep={vi.fn()}
      />,
    );
    expect(await screen.findByText("3 new")).toBeInTheDocument();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.getAttribute("aria-label"))).toEqual(["Next session", "Before the session", "Shared, 3 new", "Notes", "Plan", "Payments"]);
    expect(screen.getByText(/No session booked/)).toBeInTheDocument();
    expect(screen.getByText("You shared")).toBeInTheDocument();
    expect(screen.queryByText(/client since/i)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /message/i }));
    expect(onMessage).toHaveBeenCalledWith({ therapistClientId: "tc-1", name: "Jordan" });
    expect(await axe(container)).toHaveNoViolations();
  });
});
