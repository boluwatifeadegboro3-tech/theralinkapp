import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: vi.fn().mockResolvedValue({ error: null }) }));

import { TIPPSkillTool } from "../TIPPSkillTool";
import { saveToolEntry } from "@/lib/toolEntry";

describe("TIPPSkillTool accessibility", () => {
  it("has no axe violations once a technique's step list is active", async () => {
    const { container } = render(<TIPPSkillTool />);

    fireEvent.click(await screen.findByRole("button", { name: /Temperature/i }));

    await screen.findByText(/First: skip this if you have a heart condition/i);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("asks how someone is in words, and offers a person to talk to when it is worse", async () => {
    const { container } = render(<TIPPSkillTool />);
    fireEvent.click(await screen.findByRole("button", { name: /Temperature/i }));
    for (let i = 0; i < 10 && screen.queryByRole("button", { name: "Next step" }); i++) fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    fireEvent.click(screen.getByRole("button", { name: "I'm done" }));
    expect(screen.queryByRole("slider")).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(await screen.findByRole("button", { name: "Worse" }));
    expect(await screen.findByRole("button", { name: /Get help now/i })).toBeInTheDocument();
    expect(saveToolEntry).toHaveBeenCalledWith(expect.objectContaining({ entryData: { technique: "temperature", mood_after: "worse" } }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
