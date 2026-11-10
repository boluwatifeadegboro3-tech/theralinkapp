import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { therapist_quiet_mode: null }, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { QuietModeCard } from "../QuietModeCard";

describe("QuietModeCard accessibility", () => {
  it("has no axe violations once an availability window has been added", async () => {
    const { container } = render(<QuietModeCard />);
    fireEvent.click(await screen.findByRole("button", { name: /add/i }));
    expect(await screen.findByRole("button", { name: /remove window/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
