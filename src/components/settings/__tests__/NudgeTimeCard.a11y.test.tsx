import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "user-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ single: () => Promise.resolve({ data: { reminder_time: "09:30:00", timezone: "Europe/London" }, error: null }) }) }),
      update: () => ({ eq: () => Promise.resolve({ error: null }) }),
    }),
  },
}));

import { NudgeTimeCard } from "../NudgeTimeCard";

describe("NudgeTimeCard accessibility", () => {
  it("has no axe violations once the reminder time has loaded and the timezone helper text is showing", async () => {
    const { container, getByLabelText } = render(<NudgeTimeCard />);

    await waitFor(() => expect(getByLabelText(/send/i)).not.toBeDisabled());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
