import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: vi.fn().mockResolvedValue({ error: null }) }));

import { FocusBlockScheduler } from "../FocusBlockScheduler";

describe("FocusBlockScheduler accessibility", () => {
  it("has no axe violations once a focus block is running", async () => {
    const { container } = render(<FocusBlockScheduler />);

    fireEvent.change(await screen.findByPlaceholderText(/write report introduction/i), {
      target: { value: "Write report introduction" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Start focus block/i }));

    await screen.findByText(/End early/i);
    fireEvent.change(screen.getByPlaceholderText(/./i), { target: { value: "Got distracted by email" } });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
