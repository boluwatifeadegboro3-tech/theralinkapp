import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    }),
  },
}));

import { BoundariesCard } from "../BoundariesCard";

describe("BoundariesCard accessibility", () => {
  it("has no axe violations with Quiet Hours expanded (its start/end time fields showing)", async () => {
    const { container } = render(<BoundariesCard />);
    const quietHoursSwitch = await screen.findByRole("switch");
    fireEvent.click(quietHoursSwitch);
    await waitFor(() => expect(screen.getByLabelText(/^from$/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
