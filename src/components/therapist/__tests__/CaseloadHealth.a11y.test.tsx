import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { CaseloadHealth } from "../CaseloadHealth";
import type { Client } from "../types";

const baseClient = (overrides: Partial<Client>): Client => ({
  id: overrides.id || "c",
  client_user_id: "u",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Client" },
  ...overrides,
});

describe("CaseloadHealth accessibility", () => {
  it("has no axe violations with a mixed caseload (all buckets populated)", async () => {
    const clients = [
      baseClient({ id: "1", hasRiskFlag: true }),
      baseClient({ id: "2", engagementLevel: "low" }),
      baseClient({ id: "3", moodTrend: "up" }),
      baseClient({ id: "4" }),
    ];
    const { container } = render(<CaseloadHealth clients={clients} />);
    expect(screen.getByText("Caseload Health")).toBeInTheDocument();
    expect(screen.getAllByText("1")).toHaveLength(2);
    expect(screen.queryByText(/improving/i)).not.toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("has no axe violations with the disengaged bucket clickable, and navigates on click", async () => {
    const onDisengagedClick = vi.fn();
    const clients = [
      baseClient({ id: "1", hasRiskFlag: true }),
      baseClient({ id: "2", engagementLevel: "low" }),
      baseClient({ id: "3", moodTrend: "up" }),
      baseClient({ id: "4" }),
    ];
    const { container } = render(
      <CaseloadHealth clients={clients} onDisengagedClick={onDisengagedClick} />,
    );

    const buttons = screen.getAllByRole("button", { name: /1 disengaged client/i });
    expect(buttons.length).toBeGreaterThan(0);
    fireEvent.click(buttons[0]);
    expect(onDisengagedClick).toHaveBeenCalledTimes(1);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
