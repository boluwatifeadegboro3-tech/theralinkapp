import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/lib/momentCheckIn", () => ({ saveMomentCheckIn: vi.fn() }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "user-1" } }) }));

import { SaveAsMomentButton } from "../SaveAsMomentButton";

describe("SaveAsMomentButton accessibility", () => {
  it("has no axe violations with a visible label", async () => {
    const { container } = render(<SaveAsMomentButton text="felt anxious about the exam" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations in icon-only mode (relies on title for a name)", async () => {
    const { container } = render(<SaveAsMomentButton text="felt anxious about the exam" iconOnly />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
