import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("../ClientOverviewInsights", () => ({ ClientOverviewInsights: () => <div data-testid="overview-insights" /> }));

const checkIns = [{ id: "ci1", mood_int: 2, stress_int: 9, created_at: new Date().toISOString() }];
const riskFlags = [{ id: "rf1", reason: "High distress check-in", resolved: false, created_at: new Date().toISOString(), checkin_id: "ci1" }];

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    channel: () => { const c: any = { on: () => c, subscribe: () => c }; return c; }, removeChannel: () => {}, 
    rpc: (fn: string) => {
      if (fn === "get_client_checkins_for_therapist") return Promise.resolve({ data: checkIns, error: null });
      if (fn === "get_client_risk_flags_for_therapist") return Promise.resolve({ data: riskFlags, error: null });
      if (fn === "get_client_profile_for_therapist") return Promise.resolve({ data: [], error: null });
      return Promise.resolve({ data: null, error: null });
    },
    from: () => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        neq: () => chain,
        gte: () => chain,
        order: () => chain,
        limit: () => Promise.resolve({ data: [], error: null }),
      };
      return chain;
    },
  },
}));

import { ClientDetailOverview } from "../ClientDetailOverview";
import type { Client } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Jordan" },
  therapistClientId: "tc-1",
};

describe("ClientDetailOverview accessibility", () => {
  it("has no axe violations with an active risk flag shown (its Reviewed action)", async () => {
    const { container, getByText } = render(<ClientDetailOverview client={mockClient} />);
    await waitFor(() => expect(getByText("High distress check-in")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
