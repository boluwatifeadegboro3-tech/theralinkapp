import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/components/communication", () => ({
  VideoSessionCard: ({ session }: any) => <div data-testid="video-session-card">{session.id}</div>,
}));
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
    await waitFor(() => expect(screen.getByTestId("video-session-card")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /past/i }));
    expect(await screen.findByRole("button", { name: /mark complete/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
