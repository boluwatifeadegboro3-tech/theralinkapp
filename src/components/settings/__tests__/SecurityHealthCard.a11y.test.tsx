import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      getUser: () =>
        Promise.resolve({
          data: {
            user: {
              email: "user1@example.com",
              email_confirmed_at: null,
              last_sign_in_at: new Date(Date.now() - 1000).toISOString(),
            },
          },
          error: null,
        }),
      mfa: { listFactors: () => Promise.resolve({ data: { totp: [] }, error: null }) },
    },
  },
}));

import { SecurityHealthCard } from "../SecurityHealthCard";

describe("SecurityHealthCard accessibility", () => {
  it("has no axe violations with real issue rows (unverified email, 2FA off)", async () => {
    const { container } = render(<SecurityHealthCard />);

    await waitFor(() => expect(screen.getByText(/resend/i)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
