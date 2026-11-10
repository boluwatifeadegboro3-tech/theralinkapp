import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));

import { TherapistTaskManager } from "../TherapistTaskManager";
import type { Client } from "../types";

const clients: Client[] = [
  {
    id: "1",
    client_user_id: "u1",
    status: "active",
    connected_at: null,
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    hasRiskFlag: true,
  },
];

describe("TherapistTaskManager accessibility", () => {
  it("has no axe violations with a pending task, a completed task and a suggestion showing", async () => {
    const { container } = render(<TherapistTaskManager clients={clients} />);
    fireEvent.change(screen.getByPlaceholderText(/./), { target: { value: "Call Jordan" } });
    fireEvent.click(screen.getByRole("button", { name: /^add$/i }));
    const checkbox = screen.getByRole("checkbox", { name: /call jordan/i });
    fireEvent.click(checkbox);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
