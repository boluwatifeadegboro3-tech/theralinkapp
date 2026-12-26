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
    rpc: (fn: string) => Promise.resolve({ data: fn === "count_new_shared_entries_for_therapist" ? 3 : fn === "get_client_shared_entries_for_therapist" ? [{ id: "e1", kind: "check_in", tool_type: null, feeling_tags: [], reflection_text: "Dreading Monday", entry_data: null, created_at: "2026-12-24T10:00:00Z", before_connection: false }] : null, error: null }),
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

  const show = (props: Partial<React.ComponentProps<typeof TherapistWorkspace>> = {}) => render(
    <TherapistWorkspace
      activeClients={clients}
      onNavigate={vi.fn()}
      allAssignments={assignments}
      prepClientId={null}
      sessionPrep={null}
      prepLoading={false}
      prepGeneratedAt={null}
      onPrepClientSelect={vi.fn()}
      onGenerateSessionPrep={vi.fn()}
      {...props}
    />,
  );

  it("shows four sections with what is new, and opens the conversation and the share form, with no axe violations", async () => {
    const onMessage = vi.fn();
    const onAssign = vi.fn();
    const { container } = show({ onMessage, onAssign });
    expect(await screen.findByRole("tab", { name: "Shared, 3 new" })).toBeInTheDocument();
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Session", "Shared", "Notes", "Plan"]);
    expect(screen.getByText(/No session booked/)).toBeInTheDocument();
    expect(await screen.findByText(/Dreading Monday/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Message" }));
    expect(onMessage).toHaveBeenCalledWith({ therapistClientId: "tc-1", name: "Jordan" });
    fireEvent.click(screen.getByRole("button", { name: "Send a practice" }));
    expect(onAssign).toHaveBeenCalledWith("u1");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("moves between sections with the arrow keys", async () => {
    show();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Session" }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: "Plan" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Plan" })).toHaveFocus();
  });

  it("opens the brief on its own page, and Back returns to the person", async () => {
    const onPrepClientSelect = vi.fn();
    show({ onPrepClientSelect });
    fireEvent.click(screen.getByRole("button", { name: "Prepare the brief" }));
    expect(onPrepClientSelect).toHaveBeenCalledWith("u1");
    expect(await screen.findByTestId("prep-tab")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByRole("tablist")).toBeInTheDocument();
  });

  it("offers a prepared brief by its first point", () => {
    show({ prepClientId: "u1", sessionPrep: "1. Since last session\nA hard week.\n2. Points to talk about\nPoint: Work has followed Jordan to bed\nWhy: They wrote about it three times." });
    expect(screen.getByRole("heading", { name: "Work has followed Jordan to bed" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Read the brief" })).toBeInTheDocument();
  });

  it("keeps Payments on a page of its own", async () => {
    show({ initialTab: "payments" });
    expect(await screen.findByTestId("session-charges")).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
  });
});
