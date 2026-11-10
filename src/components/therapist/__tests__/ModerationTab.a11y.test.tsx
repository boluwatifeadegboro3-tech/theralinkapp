import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/useTherapistSubscription", () => ({
  useTherapistSubscription: () => ({
    status: { tier: "pro" },
    loading: false,
    createCheckout: vi.fn(),
    checkoutLoading: false,
  }),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (fn: string) => {
      if (fn === "get_circle_meeting_link") return Promise.resolve({ data: "https://meet.example.com/x", error: null });
      if (fn === "get_therapist_earnings") {
        return Promise.resolve({
          data: [{ pending_sessions: 1, pending_amount: 40, approved_sessions: 0, approved_amount: 0, paid_sessions: 2, paid_amount: 80 }],
          error: null,
        });
      }
      return Promise.resolve({ data: null, error: null });
    },
    from: (table: string) => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        in: () => chain,
        order: () => chain,
        limit: () => chain,
        single: () => {
          if (table === "circles") {
            return Promise.resolve({ data: { id: "circle-1", title: "Anxiety Circle", topic: "anxiety", day_of_week: 1, start_time: "18:00" }, error: null });
          }
          return Promise.resolve({ data: null, error: null });
        },
        insert: () => Promise.resolve({ data: null, error: null }),
        then: (resolve: any) => {
          if (table === "circle_moderator_assignments") {
            resolve({ data: [{ id: "a1", circle_id: "circle-1", rate_per_session: 20, currency: "GBP", status: "active" }], error: null });
          } else if (table === "moderator_sessions") {
            resolve({ data: [], error: null });
          } else if (table === "moderator_payouts") {
            resolve({ data: [], error: null });
          } else if (table === "circle_members") {
            resolve({ data: [{ id: "m1", user_id: "u1", status: "active", joined_at: new Date().toISOString() }], error: null });
          } else if (table === "profiles") {
            resolve({ data: [{ id: "u1", nickname: "Jordan" }], error: null });
          } else if (table === "moderation_logs") {
            resolve({ data: [{ id: "r1", incident_type: "other", notes: "Everything went smoothly", created_at: new Date().toISOString(), moderator_user_id: "therapist-1", reporter_user_id: null }], error: null });
          } else {
            resolve({ data: [], error: null });
          }
        },
      };
      return chain;
    },
  },
}));

import { ModerationTab } from "../ModerationTab";

describe("ModerationTab accessibility", () => {
  it("has no axe violations with the Reports panel open (note input + list)", async () => {
    const { container } = render(<ModerationTab />);
    expect(await screen.findByText("Anxiety Circle")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reports/i }));
    expect(await screen.findByText("Everything went smoothly")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
