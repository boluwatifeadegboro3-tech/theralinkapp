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
    // The next session leads the page, with its brief one tap away.
    await waitFor(() => expect(screen.getByRole("button", { name: /read the full brief/i })).toBeInTheDocument());
    // "Needs you" lists the request, the risk-flagged client (with the shared
    // triage reason) and the unread messages in one place.
    expect(screen.getByRole("heading", { name: /needs you/i })).toBeInTheDocument();
    expect(screen.getAllByText(/high distress check in/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/2 new requests/i)).toBeInTheDocument();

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

  it("has no axe violations with the quick-note client combobox open and its search/list showing", async () => {
    render(
      <HomeView
        activeClients={clients}
        assignments={assignments}
        sessionsThisWeek={1}
        onSelectClient={vi.fn()}
        onInviteClick={vi.fn()}
        onRemoveDemoClients={vi.fn()}
      />,
    );
    await waitFor(() => expect(screen.getByText(/quick note/i)).toBeInTheDocument());
    const trigger = screen.getByRole("combobox", { name: /select a client/i });
    fireEvent.click(trigger);
    expect(await screen.findByPlaceholderText(/search clients/i)).toBeInTheDocument();

    // The combobox's panel is rendered through a Popover portal straight to
    // document.body, outside the render container — so axe must scan that
    // panel directly (found via the trigger's aria-controls) rather than
    // `container`. Scanning the whole document.body here would also pull in
    // the rest of the dashboard's pre-existing markup (stats tiles, sessions,
    // triage list), which is unrelated to this combobox and out of scope.
    const panel = document.getElementById(trigger.getAttribute("aria-controls") || "");
    expect(panel).toBeTruthy();
    const results = await axe(panel!);
    expect(results).toHaveNoViolations();
  });
});
