import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          single: () => Promise.resolve({ data: { messaging_disabled: false }, error: null }),
        }),
      }),
    }),
  },
}));

import { PerClientMessagingToggle } from "../PerClientMessagingToggle";

describe("PerClientMessagingToggle accessibility", () => {
  it("has no axe violations once the switch has loaded", async () => {
    const { container } = render(<PerClientMessagingToggle therapistClientId="tc-1" />);
    await waitFor(() => expect(container.querySelector("[role='switch']")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
