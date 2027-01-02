import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

const asked = vi.hoisted(() => vi.fn());
const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/hooks/useSafetySteps", () => ({ useSafetySteps: () => false }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("./ProposeSessionDialog", () => ({ ProposeSessionDialog: () => null }));
vi.mock("../ProposeSessionDialog", () => ({ ProposeSessionDialog: () => null }));
vi.mock("../SuggestResourceDialog", () => ({ SuggestResourceDialog: () => null }));
vi.mock("../PerClientMessagingToggle", () => ({ PerClientMessagingToggle: () => <div data-testid="messaging-toggle" /> }));
vi.mock("../SessionChargesCard", () => ({ SessionChargesCard: () => <div data-testid="charges-card" /> }));
vi.mock("@/components/assessments", () => ({ AssessmentTrendChart: () => <div data-testid="assessment-chart" /> }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: (fn: string) => {
      asked(fn);
      if (fn === "get_client_risk_flags_for_therapist") {
        return Promise.resolve({
          data: [{ id: "rf1", reason: "High distress check-in", resolved: false, created_at: new Date().toISOString(), checkin_id: null }],
          error: null,
        });
      }
      return Promise.resolve({ data: [], error: null });
    },
    from: () => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        neq: () => chain,
        gte: () => chain,
        order: () => chain,
        limit: () => Object.assign(Promise.resolve({ data: [], error: null }), { maybeSingle: () => Promise.resolve({ data: null, error: null }) }),
        maybeSingle: () => Promise.resolve({ data: null, error: null }),
      };
      return chain;
    },
  },
}));

import { ClientDetailSheet } from "../ClientDetailSheet";
import type { Client } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Jordan" },
  therapistClientId: "tc-1",
  hasRiskFlag: true,
};

describe("ClientDetailSheet accessibility", () => {
  it("has no axe violations once loaded, with an active risk flag shown", async () => {
    const { container } = render(
      <ClientDetailSheet client={mockClient} open onOpenChange={vi.fn()} onChat={vi.fn()} />,
    );
    await waitFor(() => expect(screen.getByText("High distress check-in")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("shows the slim rows and workspace link, with no mood numbers", async () => {
    render(<ClientDetailSheet client={mockClient} open onOpenChange={vi.fn()} onChat={vi.fn()} />);
    await waitFor(() => expect(screen.getByText("Coping plan")).toBeInTheDocument());
    expect(screen.getByText("Next session")).toBeInTheDocument();
    expect(screen.getByText("Exercises")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open full workspace" })).toBeInTheDocument();
    expect(screen.queryByText(/mood/i)).not.toBeInTheDocument();
  });

  it("never asks for the safety flags of someone without an account, so it cannot say they failed to load", async () => {
    asked.mockClear();
    render(<ClientDetailSheet client={{ ...mockClient, hasRiskFlag: false, is_external: true }} open onOpenChange={vi.fn()} onChat={vi.fn()} />);
    await waitFor(() => expect(screen.getByText("Next session")).toBeInTheDocument());
    expect(asked).not.toHaveBeenCalledWith("get_client_risk_flags_for_therapist");
    expect(screen.queryByText(/could not load/i)).not.toBeInTheDocument();
  });
});
