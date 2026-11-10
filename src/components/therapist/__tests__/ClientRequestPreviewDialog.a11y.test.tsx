import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: [
          {
            request_id: "req-1",
            status: "pending",
            created_at: new Date().toISOString(),
            expires_at: null,
            message: "Looking forward to working together.",
            display_name: "Jordan",
            pronouns: "they/them",
            support_goals: ["Anxiety"],
            custom_goals: [],
            onboarding_goals: [],
            session_format: "online",
            typical_availability: "Evenings",
            support_preference: "Weekly",
            intake_submitted_at: new Date().toISOString(),
            intake_presenting_concerns: "Work stress",
          },
        ],
        error: null,
      }),
  },
}));

import { ClientRequestPreviewDialog } from "../ClientRequestPreviewDialog";

describe("ClientRequestPreviewDialog accessibility", () => {
  it("has no axe violations once the request preview has loaded", async () => {
    const { container } = render(
      <ClientRequestPreviewDialog
        requestId="req-1"
        onOpenChange={vi.fn()}
        onAccept={vi.fn()}
        onDecline={vi.fn()}
      />,
    );
    expect((await screen.findAllByText("Jordan")).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /accept/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
