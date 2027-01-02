import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
const video = vi.hoisted(() => ({ sessions: [] as unknown[], failed: false }));
const planFails = vi.hoisted(() => ({ on: false }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/useVideoSessions", () => ({
  useVideoSessions: () => ({ sessions: video.sessions, failed: video.failed, getJoinUrl: vi.fn(), refetch: vi.fn() }),
}));
vi.mock("@/components/communication", () => ({
  ScheduleVideoModal: () => null,
  ChatWindow: () => <div data-testid="chat-window" />,
}));
vi.mock("../TreatmentPlanEditor", () => ({ TreatmentPlanEditor: () => <div data-testid="treatment-plan" /> }));
vi.mock("../SessionNotesEditor", () => ({ SessionNotesEditor: ({ onDirtyChange }: { onDirtyChange?: (d: boolean) => void }) => <button data-testid="notes-editor" onClick={() => onDirtyChange?.(true)}>Type a note</button> }));
vi.mock("../SessionPrepTab", () => ({ SessionPrepTab: () => <div data-testid="prep-tab" /> }));
vi.mock("../BetweenSessionActivity", () => ({ WhatYouSent: () => <div data-testid="between-session" /> }));
vi.mock("@/components/session/SessionAgenda", () => ({ SessionAgenda: () => <div data-testid="agenda" /> }));
vi.mock("@/components/coping/CopingPlanEditor", () => ({ CopingPlanEditor: () => <div data-testid="coping-plan" /> }));
vi.mock("../WorkspaceClinicalContext", () => ({ WorkspaceClinicalContext: () => <div data-testid="clinical-context" /> }));
vi.mock("../PerClientMessagingToggle", () => ({ PerClientMessagingToggle: () => null }));
vi.mock("../SessionChargesCard", () => ({ SessionChargesCard: () => <div data-testid="session-charges" /> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (fn: string) => Promise.resolve({ data: fn === "count_new_shared_entries_for_therapist" ? 3 : fn === "get_client_shared_entries_for_therapist" ? [{ id: "e1", kind: "check_in", tool_type: null, feeling_tags: [], reflection_text: "Dreading Monday", entry_data: null, created_at: "2026-12-24T10:00:00Z", before_connection: false }] : null, error: null }),
    from: (table: string) => {
      const result = table === "session_agenda_items" ? { count: 2, error: null }
        : table === "therapist_session_notes" ? { data: { session_date: "2025-12-23" }, error: null }
        : table === "therapist_treatment_plans" ? { data: null, error: planFails.on ? { message: "down" } : null }
        : { data: { details: { goals: [], milestones: [] } }, error: null };
      const q: Record<string, unknown> = { then: (ok: (v: unknown) => unknown) => Promise.resolve(result).then(ok) };
      for (const step of ["select", "eq", "order", "limit", "maybeSingle", "update"]) q[step] = () => q;
      return q;
    },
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

  beforeEach(() => { video.sessions = []; video.failed = false; planFails.on = false; });

  it("says what is inside each part, and opens the conversation and the share form, with no axe violations", async () => {
    const onMessage = vi.fn();
    const onAssign = vi.fn();
    const { container } = show({ onMessage, onAssign });
    expect(await screen.findByRole("button", { name: "Shared 3 new “Dreading Monday”" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Topics Waiting: 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Notes Last: 23 Dec 2025" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Plan Nothing yet" })).toBeInTheDocument();
    expect(screen.getByText(/No session booked yet/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Message" }));
    expect(onMessage).toHaveBeenCalledWith({ therapistClientId: "tc-1", name: "Jordan" });
    fireEvent.click(screen.getByRole("button", { name: "Share something A practice, a read or a check-up" }));
    expect(onAssign).toHaveBeenCalledWith("u1");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("offers the note, the plan and sharing at the top", async () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Write a note Only you can see this." }));
    expect(await screen.findByTestId("notes-editor")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(await screen.findByRole("button", { name: "Edit the plan Goals and small steps" }));
    expect(await screen.findByTestId("treatment-plan")).toBeInTheDocument();
  });

  it("says so when a part could not be checked, and claims nothing about sessions it could not read", async () => {
    planFails.on = true;
    video.failed = true;
    show();
    expect(await screen.findByRole("button", { name: "Plan Could not be checked" })).toBeInTheDocument();
    expect(screen.queryByText(/No session booked/)).toBeNull();
  });

  it("offers the call only when it can be joined", () => {
    const at = (minutes: number) => [{ id: "s1", status: "scheduled", duration_minutes: 50, scheduled_for: new Date(Date.now() + minutes * 60_000).toISOString() }];
    video.sessions = at(24 * 60);
    const { unmount } = show();
    expect(screen.queryByRole("button", { name: "Join video" })).toBeNull();
    unmount();
    video.sessions = at(2);
    show();
    expect(screen.getByRole("button", { name: "Join video" })).toBeInTheDocument();
  });

  it("opens each part on its own page, and Back returns to the person", async () => {
    show();
    fireEvent.click(await screen.findByRole("button", { name: /^Topics/ }));
    expect(await screen.findByTestId("agenda")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Topics" })).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(await screen.findByRole("button", { name: /^Shared/ }));
    const sent = await screen.findByRole("button", { name: "You sent" });
    expect(await screen.findByText(/Dreading Monday/)).toBeVisible();
    fireEvent.click(sent);
    expect(screen.getByTestId("between-session")).toBeVisible();
    expect(screen.getByText(/Dreading Monday/)).not.toBeVisible();
  });

  it("asks before leaving a note that is not saved", async () => {
    show({ initialTab: "clinical" });
    fireEvent.click(await screen.findByTestId("notes-editor"));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(await screen.findByRole("button", { name: "Keep editing" }));
    expect(screen.getByTestId("notes-editor")).toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: "Back" }));
    fireEvent.click(await screen.findByRole("button", { name: "Discard and leave" }));
    expect(await screen.findByRole("button", { name: /^Notes/ })).toBeInTheDocument();
  });

  it("opens the brief on its own page, and Back returns to the person", async () => {
    const onPrepClientSelect = vi.fn();
    show({ onPrepClientSelect });
    fireEvent.click(screen.getByRole("button", { name: "Prepare the brief" }));
    expect(onPrepClientSelect).toHaveBeenCalledWith("u1");
    expect(await screen.findByTestId("prep-tab")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Notes/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(await screen.findByRole("button", { name: /^Notes/ })).toBeInTheDocument();
  });

  it("offers a prepared brief by its first point", () => {
    show({ prepClientId: "u1", sessionPrep: "1. Since last session\nA hard week.\n2. Points to talk about\nPoint: Work has followed Jordan to bed\nWhy: They wrote about it three times." });
    expect(screen.getByRole("heading", { name: "Work has followed Jordan to bed" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Read the brief" })).toBeInTheDocument();
  });

  it("keeps Payments on a page of its own", async () => {
    show({ initialTab: "payments" });
    expect(await screen.findByTestId("session-charges")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Notes/ })).toBeNull();
  });
});
