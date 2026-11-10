import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "user-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: { email_all_notifications: true }, error: null }) }) }),
      upsert: () => Promise.resolve({ error: null }),
    }),
  },
}));

import { EmailAllNotificationsSwitch } from "../EmailAllNotificationsSwitch";

describe("EmailAllNotificationsSwitch accessibility", () => {
  it("has no axe violations once the preference has loaded (switch enabled)", async () => {
    const { container, getByRole } = render(<EmailAllNotificationsSwitch />);

    await waitFor(() => expect(getByRole("switch")).not.toBeDisabled());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
