import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        or: () => ({
          limit: () =>
            Promise.resolve({
              data: [
                {
                  id: "u1",
                  email: "u1@example.com",
                  nickname: "Dr. One",
                  public_bio: "Old bio",
                  public_bio_pending: "New bio with more detail",
                },
              ],
              error: null,
            }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
  },
}));

import { ProfileChangesTab } from "../ProfileChangesTab";

describe("ProfileChangesTab accessibility", () => {
  it("has no axe violations with a real pending change rendered", async () => {
    const { container } = render(<ProfileChangesTab />);

    await waitFor(() => expect(screen.getByText("New bio with more detail")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
