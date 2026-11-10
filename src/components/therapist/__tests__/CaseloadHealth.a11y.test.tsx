import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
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
    expect(screen.getAllByText("1")).toHaveLength(4);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
