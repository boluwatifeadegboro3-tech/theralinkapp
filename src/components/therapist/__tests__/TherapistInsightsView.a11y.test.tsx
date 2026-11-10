import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        in: () => ({
          eq: () => ({
            or: () => ({
              order: () => ({
                limit: () =>
                  Promise.resolve({
                    data: [
                      {
                        id: "ins1",
                        user_id: "u1",
                        insight_type: "pattern",
                        insight_data: { title: "Mood dip on weekends", description: "Lower mood reported Saturdays.", priority: "high" },
                        confidence: 0.8,
                        acted_on: false,
                        dismissed: false,
                        created_at: new Date().toISOString(),
                      },
                    ],
                    error: null,
                  }),
              }),
            }),
          }),
        }),
      }),
      insert: () => Promise.resolve({ data: null, error: null }),
    }),
    rpc: () => Promise.resolve({ data: null, error: null }),
  },
}));

import { TherapistInsightsView } from "../TherapistInsightsView";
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

describe("TherapistInsightsView accessibility", () => {
  it("has no axe violations with a high-priority insight listed (apply/dismiss actions)", async () => {
    const { container } = render(<TherapistInsightsView activeClients={clients} />);
    await waitFor(() => expect(screen.getByText("Mood dip on weekends")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
