import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { ClientTriageList } from "../ClientTriageList";
import type { Client } from "../types";

const clients: Client[] = [
  {
    id: "1",
    client_user_id: "u1",
    status: "active",
    connected_at: new Date(Date.now() - 30 * 86400000).toISOString(),
    invited_at: new Date().toISOString(),
    profile: { nickname: "Jordan" },
    hasRiskFlag: true,
    lastCheckIn: { mood_int: 4, stress_int: 6, created_at: new Date().toISOString() },
  },
];

describe("ClientTriageList accessibility", () => {
  it("has no axe violations with an at-risk client listed", async () => {
    const { container } = render(
      <ClientTriageList clients={clients} onSelectClient={vi.fn()} onChat={vi.fn()} />,
    );
    expect(screen.getByText("Jordan")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
