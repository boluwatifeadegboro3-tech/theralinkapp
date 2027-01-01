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
    const onAddClient = vi.fn();
    const { container } = render(<TherapistMessagesView activeClients={[]} onAddClient={onAddClient} />);
    expect(screen.getAllByText(/no.*clients/i)).toHaveLength(1);
    expect(screen.queryByText("0 people")).not.toBeInTheDocument();
    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add a client" }));
    expect(onAddClient).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
