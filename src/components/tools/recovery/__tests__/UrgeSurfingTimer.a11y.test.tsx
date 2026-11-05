import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

import { UrgeSurfingTimer } from "../UrgeSurfingTimer";

describe("UrgeSurfingTimer accessibility", () => {
  it("has no axe violations once the surf timer is running", async () => {
    const { container } = render(<UrgeSurfingTimer />);
    fireEvent.change(screen.getByPlaceholderText(/Urge to drink/i), {
      target: { value: "Urge to check my phone" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Start 15-min urge surf/i }));
    await screen.findByRole("button", { name: /Pause/i });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
