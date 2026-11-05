import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({ order: () => ({ limit: () => ({ single: () => Promise.resolve({ data: null, error: null }) }) }) }),
        }),
      }),
    }),
  },
}));

import { WeeklyReflection } from "../WeeklyReflection";

describe("WeeklyReflection accessibility", () => {
  it("has no axe violations once a reflection has content (Save-as-Moment button showing)", async () => {
    const { container } = render(<WeeklyReflection />);
    fireEvent.change(screen.getByPlaceholderText(/good conversation/i), {
      target: { value: "Had a good conversation with my sister" },
    });
    await screen.findByRole("button", { name: /Turn into a Moment reflection/i });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
