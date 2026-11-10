import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: {
          invited_total: 20,
          invited_pending: 5,
          invited_accepted: 15,
          intake_started: 12,
          intake_submitted: 9,
          requests_pending: 4,
          requests_accepted: 8,
          requests_oldest_pending: new Date(Date.now() - 86_400_000 * 3).toISOString(),
        },
        error: null,
      }),
  },
}));

import { IntakePipelineCard } from "../IntakePipelineCard";

describe("IntakePipelineCard accessibility", () => {
  it("has no axe violations once real pipeline stats have loaded", async () => {
    const { container } = render(<IntakePipelineCard />);

    await waitFor(() => expect(screen.getByText("20")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
