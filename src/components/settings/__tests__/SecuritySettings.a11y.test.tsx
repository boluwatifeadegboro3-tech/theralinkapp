import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { within } from "@testing-library/dom";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { signOut: vi.fn(), updateUser: vi.fn() } },
}));
vi.mock("../TwoStepVerificationCard", () => ({ TwoStepVerificationCard: () => <div>Two-step card stub</div> }));
vi.mock("../SecurityHealthCard", () => ({ SecurityHealthCard: () => <div>Security health stub</div> }));

import { SecuritySettings } from "../SecuritySettings";

describe("SecuritySettings accessibility", () => {
  it("has no axe violations with the change-password dialog open and password visibility toggled", async () => {
    const { container } = render(<SecuritySettings />);

    fireEvent.click(screen.getByRole("button", { name: /change/i }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: "s3cret!" } });
    // Toggle the icon-only show/hide password button.
    const toggleButtons = within(dialog).queryAllByRole("button");
    const eyeToggle = toggleButtons.find((b) => !b.textContent?.trim());
    if (eyeToggle) fireEvent.click(eyeToggle);

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
