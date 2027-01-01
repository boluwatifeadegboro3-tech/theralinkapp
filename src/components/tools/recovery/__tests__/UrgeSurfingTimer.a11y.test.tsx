import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

const save = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: save }));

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

  it("asks how someone is in words, and offers a person to talk to when it is worse", async () => {
    const { container } = render(<UrgeSurfingTimer />);
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Start 15-min urge surf/i }));
    fireEvent.click(screen.getByRole("button", { name: "End early" }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Worse" }));
    expect(await screen.findByRole("button", { name: /Get help now/i })).toBeInTheDocument();
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ entryData: { urge_description: "", mood_after: "worse", duration_s: 0 } }));
  });
});
