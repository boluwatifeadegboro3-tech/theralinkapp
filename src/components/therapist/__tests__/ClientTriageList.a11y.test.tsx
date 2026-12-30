import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen } from "@/test/test-utils";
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
      <ClientTriageList clients={clients} onSelectClient={vi.fn()} />,
    );
    expect(screen.getByText("Jordan")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("lists only what the therapist can act on, longest wait first, and never check-ins", () => {
    const base = { ...clients[0], hasRiskFlag: false, lastCheckIn: null };
    const onSelect = vi.fn();
    render(<ClientTriageList onSelectClient={onSelect} clients={[
      { ...base, id: "q", profile: { nickname: "Quiet" }, engagementLevel: "low" },
      { ...base, id: "p", profile: { nickname: "Late" }, practiceOverdueSince: "2026-12-01" },
      { ...base, id: "m", profile: { nickname: "Newer" }, waitingSince: "2026-12-20T10:00:00" },
      { ...base, id: "n", profile: { nickname: "Older" }, waitingSince: "2026-12-10T10:00:00" },
      { ...base, id: "s", profile: { nickname: "Safety" }, hasRiskFlag: true },
    ]} />);
    const rows = screen.getAllByRole("button").map((b) => b.textContent);
    expect(rows).toHaveLength(4);
    expect(rows[0]).toMatch(/Safety.*Safety flag/);
    expect(rows[1]).toMatch(/Older.*Waiting for your reply since 10 Dec/);
    expect(rows[2]).toContain("Newer");
    expect(rows[3]).toMatch(/Late.*Practice overdue since 1 Dec/);
    fireEvent.click(screen.getByRole("button", { name: /Older/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "n" }));
  });
});
