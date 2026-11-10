import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () => ({
          limit: () =>
            Promise.resolve({
              data: [
                { id: "e1", boundary: "RouteErrorBoundary", message: "Cannot read properties of undefined", pathname: "/dashboard", user_agent: "test-agent", created_at: new Date().toISOString() },
              ],
              error: null,
            }),
        }),
      }),
    }),
  },
}));

import { ClientErrorsTab } from "../ClientErrorsTab";

describe("ClientErrorsTab accessibility", () => {
  it("has no axe violations with real error rows rendered", async () => {
    const { container } = render(<ClientErrorsTab />);

    await waitFor(() => expect(screen.getByText("Cannot read properties of undefined")).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
