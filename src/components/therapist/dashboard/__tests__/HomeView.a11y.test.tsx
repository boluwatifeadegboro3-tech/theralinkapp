import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, profile: { nickname: "Dr. Smith" } }) }));

const soonIso = new Date(Date.now() + 5 * 60000).toISOString();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const chain: any = {
        select: (...args: any[]) => {
          if (table === "client_requests" && args[1]?.count) {
            return { eq: () => ({ eq: () => Promise.resolve({ count: 2, error: null }) }) };
          }
          return chain;
        },
        eq: () => chain,
        gte: () => chain,
        lte: () => chain,
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        single: () => Promise.resolve({ data: null, error: null }),
        order: () =>
          table === "therapist_client_video_sessions"
            ? Promise.resolve({
                data: [{ id: "s1", scheduled_for: soonIso, duration_minutes: 50, therapist_client_id: "tc-1" }],
                error: null,
              })
            : Promise.resolve({ data: [], error: null }),
        insert: () => Promise.resolve({ data: null, error: null }),
      };
      return chain;
    },
    rpc: () => Promise.resolve({ data: [], error: null }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: vi.fn(),
  },
}));

import { HomeView } from "../HomeView";
import type { Client, Assignment } from "../../types";

const clients: Client[] = [
  {
    id: "c1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    therapistClientId: "tc-1",
    hasRiskFlag: true,
    unreadMessages: 2,
    lastCheckIn: { mood_int: 6, stress_int: 4, created_at: new Date().toISOString() },
  },
];
const assignments: Assignment[] = [];

describe("HomeView accessibility", () => {
  it("has no axe violations with the imminent-session banner, pending requests, alerts and quick note all showing", async () => {
    const { container } = render(
      <HomeView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={1}
        onSelectClient={vi.fn()}
        onInviteClick={vi.fn()}
        onRemoveDemoClients={vi.fn()}
      />,
    );
    await waitFor(() => expect(screen.getByText(/open prep/i)).toBeInTheDocument());
    // "Needs attention" is now rendered by ClientTriageList (see HomeView.tsx),
    // which surfaces this risk-flagged client under its own reason/status text
    // rather than the old alerts section's "Risk flag active" copy.
    expect(screen.getAllByText(/high distress check in/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/at risk/i).length).toBeGreaterThan(0);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("adapts ClientTriageList's full Client onChat callback to the {therapistClientId, name} shape onChat expects", async () => {
    const onChat = vi.fn();
    render(
      <HomeView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={1}
        onSelectClient={vi.fn()}
        onInviteClick={vi.fn()}
        onRemoveDemoClients={vi.fn()}
        onChat={onChat}
      />,
    );
    await waitFor(() => expect(screen.getByText(/high distress check in/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /chat with jordan/i }));
    expect(onChat).toHaveBeenCalledWith({ therapistClientId: "tc-1", name: "Jordan" });
  });
});
