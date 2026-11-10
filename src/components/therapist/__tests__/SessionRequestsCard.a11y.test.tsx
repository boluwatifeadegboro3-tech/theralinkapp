import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/components/communication/ChatDrawer", () => ({ ChatDrawer: () => <div data-testid="chat-drawer" /> }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () => Promise.resolve({ data: [], error: null }),
    channel: () => {
      const ch: any = { on: () => ch, subscribe: () => ch };
      return ch;
    },
    removeChannel: vi.fn(),
    from: (table: string) => {
      const resolve = () => {
        if (table === "therapist_clients") return { data: [{ id: "tc-1", client_user_id: "u1" }], error: null };
        if (table === "session_requests") {
          return {
            data: [
              {
                id: "sr-1",
                therapist_client_id: "tc-1",
                proposed_time: new Date(Date.now() + 86400000).toISOString(),
                client_note: "Hoping for a morning slot",
                status: "pending",
                created_at: new Date().toISOString(),
              },
            ],
            error: null,
          };
        }
        if (table === "profiles") return { data: [{ id: "u1", nickname: "Jordan", public_display_name: null }], error: null };
        return { data: [], error: null };
      };
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        order: () => chain,
        limit: () => Promise.resolve(resolve()),
        then: (onFulfilled: any) => Promise.resolve(onFulfilled(resolve())),
      };
      return chain;
    },
  },
}));

import { SessionRequestsCard } from "../SessionRequestsCard";

describe("SessionRequestsCard accessibility", () => {
  it("has no axe violations with a pending session request's Confirm/Decline actions showing", async () => {
    const { container } = render(<SessionRequestsCard />);
    fireEvent.click(await screen.findByRole("tab", { name: /session requests/i }));
    expect(await screen.findByText("Jordan")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /confirm/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
