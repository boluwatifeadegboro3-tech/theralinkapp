import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { DangerZone } from "../DangerZone";

describe("DangerZone accessibility", () => {
  it("has no axe violations with the delete-account confirmation dialog open", async () => {
    const { container } = render(<DangerZone userId="user-1" />);

    fireEvent.click(screen.getByRole("button", { name: /delete account/i }));
    const dialog = await screen.findByRole("dialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
