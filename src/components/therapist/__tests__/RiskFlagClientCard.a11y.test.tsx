import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { RiskFlagClientCard } from "../RiskFlagClientCard";
import type { Client } from "../types";

const mockClient: Client = {
  id: "client-1",
  client_user_id: "user-1",
  status: "active",
  connected_at: null,
  invited_at: new Date().toISOString(),
  profile: { nickname: "Jordan" },
  hasRiskFlag: true,
  therapistClientId: "tc-1",
};

describe("RiskFlagClientCard accessibility", () => {
  it("has no axe violations with an active risk flag and a view-details action", async () => {
    const { container } = render(
      <RiskFlagClientCard client={mockClient} onViewDetails={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: /view details/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
