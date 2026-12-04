import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: vi.fn().mockResolvedValue({ error: null }) }));

import { TIPPSkillTool } from "../TIPPSkillTool";

describe("TIPPSkillTool accessibility", () => {
  it("has no axe violations once a technique's step list is active", async () => {
    const { container } = render(<TIPPSkillTool />);

    fireEvent.click(await screen.findByRole("button", { name: /Temperature/i }));
    fireEvent.click(await screen.findByRole("button", { name: /Begin Temperature/i }));

    await screen.findByText(/First, a check: skip this technique if you have a heart condition/i);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
