import { afterAll, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, profile: { nickname: "Dr. Smith" } }) }));

// Pin the clock to midday so "5 minutes from now" is always still today.
const soonIso = vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const noon = new Date();
  noon.setHours(12, 0, 0, 0);
  vi.setSystemTime(noon);
  return new Date(noon.getTime() + 5 * 60000).toISOString();
});
afterAll(() => { vi.useRealTimers(); });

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
  it("has no axe violations with the photo greeting, today's session, pending requests and needs-you list showing", async () => {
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
    await waitFor(() => expect(screen.getAllByRole("button", { name: /read the brief/i }).length).toBeGreaterThan(0));
    // Needs you (ClientTriageList) puts the risk-flagged client first with a plain tag.
    expect(screen.getAllByText(/safety flag/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("opens the person from their Needs you row", async () => {
    const onSelectClient = vi.fn();
    render(
      <HomeView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={1}
        onSelectClient={onSelectClient}
        onInviteClick={vi.fn()}
        onRemoveDemoClients={vi.fn()}
      />,
    );
    await waitFor(() => expect(screen.getAllByText(/safety flag/i).length).toBeGreaterThan(0));
    fireEvent.click(screen.getByRole("button", { name: /jordan.*safety flag/i }));
    expect(onSelectClient).toHaveBeenCalledWith(expect.objectContaining({ therapistClientId: "tc-1" }));
  });
});
