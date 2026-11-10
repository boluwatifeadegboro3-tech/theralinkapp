import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () => Promise.resolve({ data: [], error: null }),
    from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }),
  },
}));

import { SessionPrepTab } from "../SessionPrepTab";
import type { Client } from "../types";

const clients: Client[] = [
  {
    id: "1",
    client_user_id: "u1",
    status: "active",
    therapistClientId: "tc1",
    connected_at: null,
    invited_at: "2024-01-01",
    profile: { nickname: "Jordan" },
  },
];

const sessionPrep = `Quick Overview: Jordan has reported improved mood this week.

Key Patterns: Sleep continues to be disrupted on weeknights.

Suggested Session Topics:
- Explore weeknight routine
- Revisit grounding exercise`;

describe("SessionPrepTab accessibility", () => {
  it("has no axe violations with a generated prep summary (parsed sections + copy/save actions) showing", async () => {
    const { container } = render(
      <SessionPrepTab
        activeClients={clients}
        selectedClientId="u1"
        onClientSelect={vi.fn()}
        onGenerate={vi.fn()}
        sessionPrep={sessionPrep}
        isLoading={false}
        generatedAt={new Date()}
      />,
    );
    await waitFor(() => expect(screen.getByText(/jordan has reported improved mood/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
