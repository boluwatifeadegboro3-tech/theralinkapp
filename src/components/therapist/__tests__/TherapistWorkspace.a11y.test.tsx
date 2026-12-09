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
vi.mock("../SessionChargesCard", () => ({ SessionChargesCard: () => <div data-testid="session-charges" /> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { settings: { goals: [], milestones: [] } }, error: null }) }) }) }),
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
  it("has no axe violations on the Plan tab with a milestone added", async () => {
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
    const milestoneInput = await screen.findByPlaceholderText(/record a milestone/i);
    fireEvent.change(milestoneInput, { target: { value: "Completed first module" } });
    fireEvent.click(screen.getByRole("button", { name: /add milestone/i }));
    expect(await screen.findByText("Completed first module")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("shows the at-a-glance facts and five sections, with no axe violations", async () => {
    const { container } = render(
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
      />,
    );
    expect(await screen.findByText("Next session")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(await axe(container)).toHaveNoViolations();
  });
});
