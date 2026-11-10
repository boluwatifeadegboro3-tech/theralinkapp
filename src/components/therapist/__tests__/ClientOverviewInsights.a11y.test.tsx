import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";
import { vi } from "vitest";

const checkIns = Array.from({ length: 10 }, (_, i) => ({
  id: `ci${i}`,
  mood_int: 6,
  stress_int: 5,
  sleep_quality_int: 3,
  energy_level_int: 3,
  feeling_tags: ["anxious", "calm"],
  created_at: new Date(Date.now() - i * 86400000).toISOString(),
  reflection_text: null,
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            gte: () => ({ order: () => Promise.resolve({ data: checkIns, error: null }) }),
          }),
        }),
      }),
    }),
  },
}));

import { ClientOverviewInsights } from "../ClientOverviewInsights";

describe("ClientOverviewInsights accessibility", () => {
  it("has no axe violations once sparklines, themes and risk/protective signals have loaded", async () => {
    const { container, getByText } = render(<ClientOverviewInsights clientId="client-1" />);
    await waitFor(() => expect(getByText(/top themes/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
