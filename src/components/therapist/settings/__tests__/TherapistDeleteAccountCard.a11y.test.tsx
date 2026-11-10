import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { TherapistDeleteAccountCard } from "../TherapistDeleteAccountCard";

describe("TherapistDeleteAccountCard accessibility", () => {
  it("has no axe violations with the delete-confirmation dialog open and text typed", async () => {
    const { container } = render(<TherapistDeleteAccountCard />);

    fireEvent.click(screen.getByRole("button", { name: /delete my account/i }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(screen.getByLabelText(/confirmation/i), { target: { value: "DELETE" } });

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
