import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
const invoke = vi.hoisted(() => vi.fn());
const update = vi.hoisted(() => vi.fn());
const toast = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }), toast }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/components/communication/ChatDrawer", () => ({ ChatDrawer: () => <div /> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () => Promise.resolve({ data: [{ client_id: "u1", display_name: "Jordan" }], error: null }),
    functions: { invoke },
    channel: () => { const ch: any = { on: () => ch, subscribe: () => ch }; return ch; },
    removeChannel: vi.fn(),
    from: (table: string) => {
      const resolve = () => {
        if (table === "therapist_clients") return { data: [{ id: "tc-1", client_user_id: "u1" }], error: null };
        if (table === "session_requests") return { data: [{ id: "sr-1", therapist_client_id: "tc-1", proposed_time: new Date(Date.now() + 86400000).toISOString(), client_note: null, status: "pending", created_at: new Date().toISOString() }], error: null };
        if (table === "profiles") return { data: [{ id: "u1", nickname: "Jordan", public_display_name: null }], error: null };
        return { data: [], error: null };
      };
      const chain: any = {
        select: () => chain, eq: () => chain, in: () => chain, order: () => chain,
        update: (v: unknown) => { update(table, v); return chain; },
        limit: () => Promise.resolve(resolve()),
        then: (f: any) => Promise.resolve(f(resolve())),
      };
      return chain;
    },
  },
}));

import { SessionRequestsCard } from "../SessionRequestsCard";

describe("SessionRequestsCard paid requests", () => {
  beforeEach(() => { invoke.mockReset(); update.mockReset(); });

  it("declining a paid request goes through the server, which refunds the client", async () => {
    invoke.mockImplementation((name: string) => Promise.resolve(name === "book-paid-session" ? { data: { paid: true, declined: true, refunded: true }, error: null } : { data: null, error: null }));
    render(<SessionRequestsCard />);
    fireEvent.click(await screen.findByRole("tab", { name: /sessions/i }));
    fireEvent.click(await screen.findByRole("button", { name: /^decline/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith("book-paid-session", { body: { action: "respond", request_id: "sr-1", decision: "decline" } }));
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.objectContaining({ description: "Your client has been refunded in full." })));
    expect(update).not.toHaveBeenCalledWith("session_requests", expect.anything());
  });

  it("accepting a paid request books it on the server, never the unpaid path", async () => {
    invoke.mockImplementation((name: string) => Promise.resolve(name === "book-paid-session" ? { data: { paid: true, booked: true, video_session_id: "vs-1" }, error: null } : { data: null, error: null }));
    render(<SessionRequestsCard />);
    fireEvent.click(await screen.findByRole("tab", { name: /sessions/i }));
    fireEvent.click(await screen.findByRole("button", { name: /^(confirm|accept)/i }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith("book-paid-session", { body: { action: "respond", request_id: "sr-1", decision: "accept" } }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith("sync-video-session-integrations", expect.anything()));
    expect(update).not.toHaveBeenCalledWith("session_requests", expect.anything());
  });
});
