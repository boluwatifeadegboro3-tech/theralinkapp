import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      mfa: {
        listFactors: vi.fn().mockResolvedValue({ data: { totp: [] }, error: null }),
        enroll: vi.fn().mockResolvedValue({
          data: { id: "factor-1", totp: { qr_code: "data:image/png;base64,abc", secret: "ABCD1234" } },
          error: null,
        }),
      },
    },
  },
}));

import { TwoStepVerificationCard } from "../TwoStepVerificationCard";

describe("TwoStepVerificationCard accessibility", () => {
  it("has no axe violations with the enrollment QR dialog open", async () => {
    const { container } = render(<TwoStepVerificationCard />);

    const setupButton = await screen.findByRole("button", { name: /set up/i });
    fireEvent.click(setupButton);
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(screen.getByAltText(/qr/i)).toBeInTheDocument());

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
