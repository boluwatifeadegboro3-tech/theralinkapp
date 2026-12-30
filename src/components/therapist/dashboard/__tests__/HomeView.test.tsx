import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, profile: { nickname: "Dr. Smith" } }) }));

const sessionsResult = vi.hoisted(() => ({ data: [] as unknown[], error: null as { message: string } | null }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const chain: any = {
        select: (...args: any[]) => {
          if (table === "client_requests" && args[1]?.count) {
            return { eq: () => ({ eq: () => Promise.resolve({ count: 0, error: null }) }) };
          }
          return chain;
        },
        eq: () => chain,
        gte: () => chain,
        lte: () => chain,
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
        order: () => Promise.resolve({ ...sessionsResult }),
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
  },
  {
    id: "c2",
    client_user_id: "u2",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Alex" },
    therapistClientId: "tc-2",
  },
];
const assignments: Assignment[] = [];

describe("HomeView sessions", () => {
  const home = () => render(
    <HomeView activeClients={clients} assignments={assignments} sessionsThisWeek={0} onSelectClient={vi.fn()} onInviteClick={vi.fn()} />,
  );

  it("says nothing is booked only when the sessions were read", async () => {
    home();
    expect(await screen.findByText("Nothing booked today")).toBeInTheDocument();
  });

  it("offers to try again when the sessions could not load, instead of an empty day", async () => {
    sessionsResult.error = { message: "offline" };
    home();
    const retry = await screen.findByRole("button", { name: /try again/i });
    expect(screen.queryByText("Nothing booked today")).not.toBeInTheDocument();
    sessionsResult.error = null;
    fireEvent.click(retry);
    expect(await screen.findByText("Nothing booked today")).toBeInTheDocument();
  });
});
