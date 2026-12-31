import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/components/communication", () => ({ ChatWindow: () => <div data-testid="chat-window" /> }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        in: () => ({
          order: () => ({
            limit: () =>
              Promise.resolve({
                data: [
                  { therapist_client_id: "tc-1", content: "Hi there", created_at: new Date().toISOString(), sender_id: "user-1", read_at: null },
                ],
                error: null,
              }),
          }),
        }),
        // Next session lookup for the open conversation.
        eq: () => ({
          gte: () => ({
            order: () => ({
              limit: () => Promise.resolve({ data: [{ scheduled_for: new Date(Date.now() + 86400000).toISOString() }], error: null }),
            }),
          }),
        }),
      }),
    }),
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: vi.fn(),
  },
}));

import { TherapistMessagesView } from "../TherapistMessagesView";
import type { Client } from "../types";

const clients: Client[] = [
  {
    id: "c1",
    client_user_id: "user-1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    therapistClientId: "tc-1",
  },
];

describe("TherapistMessagesView accessibility", () => {
  it("has no axe violations with a conversation open (chat pane showing)", async () => {
    const { container } = render(<TherapistMessagesView activeClients={clients} />);
    fireEvent.click(await screen.findByText("Jordan"));
    expect(await screen.findByTestId("chat-window")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("says there are no clients yet instead of counting nobody", async () => {
    render(<TherapistMessagesView activeClients={[]} />);
    expect(await screen.findByText("No clients yet")).toBeInTheDocument();
    expect(screen.queryByText("0 people")).not.toBeInTheDocument();
  });
});
