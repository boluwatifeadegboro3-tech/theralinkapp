import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const chain: any = {
        select: () => chain,
        order: () => Promise.resolve(
          table === "therapist_client_video_sessions"
            ? {
                data: [
                  {
                    id: "s1",
                    therapist_client_id: "tc-1",
                    scheduled_for: new Date(Date.now() - 86400000).toISOString(),
                    duration_minutes: 50,
                    status: "scheduled",
                    room_name: "room1",
                    join_url: null,
                  },
                ],
                error: null,
              }
            : { data: [], error: null },
        ),
        eq: () => Promise.resolve({ data: [], error: null }),
        in: () => Promise.resolve({ data: [], error: null }),
      };
      return chain;
    },
    channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
    removeChannel: vi.fn(),
  },
}));

import { TherapistSessionsView } from "../TherapistSessionsView";
import type { Client } from "../types";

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

describe("TherapistSessionsView accessibility", () => {
  it("has no axe violations on the Past tab with a scheduled session's follow-up actions showing", async () => {
    const { container } = render(
      <TherapistSessionsView activeClients={clients} onNavigate={vi.fn()} onOpenSessionNotes={vi.fn()} />,
    );
    await waitFor(() => expect(screen.getByRole("tab", { name: /past/i })).toBeInTheDocument());
    fireEvent.click(screen.getByRole("tab", { name: /past/i }));
    expect(await screen.findByRole("button", { name: /mark complete/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("offers Book a session where nothing is booked, and asks for a client first when there is none", async () => {
    const onAddClient = vi.fn();
    const { container } = render(<TherapistSessionsView activeClients={[]} onAddClient={onAddClient} />);
    // The list opens on Past here, because the only session was yesterday.
    await screen.findByRole("button", { name: /mark complete/i });
    fireEvent.click(screen.getByRole("tab", { name: /upcoming/i }));
    const book = await screen.findByRole("button", { name: "Book a session" });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(book);
    fireEvent.click(await screen.findByRole("button", { name: "Add a client" }));
    expect(onAddClient).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("tab", { name: /past/i }));
    expect(screen.queryByRole("button", { name: "Book a session" })).not.toBeInTheDocument();
  });
});
