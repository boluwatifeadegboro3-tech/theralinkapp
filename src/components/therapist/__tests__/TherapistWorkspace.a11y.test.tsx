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
  it("has no axe violations on the Treatment Plan tab with a goal and milestone added", async () => {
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
    const goalInput = await screen.findByPlaceholderText(/add a treatment goal/i);
    fireEvent.change(goalInput, { target: { value: "Reduce anxiety" } });
    fireEvent.click(screen.getByRole("button", { name: /add goal/i }));
    expect(await screen.findByText("Reduce anxiety")).toBeInTheDocument();

    const milestoneInput = screen.getByPlaceholderText(/record a milestone/i);
    fireEvent.change(milestoneInput, { target: { value: "Completed first module" } });
    fireEvent.click(screen.getByRole("button", { name: /add milestone/i }));
    expect(await screen.findByText("Completed first module")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
