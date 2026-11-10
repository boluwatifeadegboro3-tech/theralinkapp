import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";
import { vi } from "vitest";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    rpc: () =>
      Promise.resolve({
        data: Array.from({ length: 5 }, (_, i) => ({
          id: `c${i}`,
          mood_int: 6,
          stress_int: 4,
          sleep_quality_int: 3,
          energy_level_int: 3,
          created_at: new Date().toISOString(),
          feeling_tags: ["calm", "hopeful"],
        })),
        error: null,
      }),
  },
}));

import { SessionSnapshotStrip } from "../SessionSnapshotStrip";

describe("SessionSnapshotStrip accessibility", () => {
  it("has no axe violations once the snapshot (including top feelings) has loaded", async () => {
    const { container, getByText } = render(<SessionSnapshotStrip clientId="client-1" />);
    await waitFor(() => expect(getByText(/top feelings/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
