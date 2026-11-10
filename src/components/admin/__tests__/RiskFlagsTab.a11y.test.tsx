import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { RiskFlagsTab } from "../RiskFlagsTab";

describe("RiskFlagsTab accessibility", () => {
  it("has no axe violations with a mix of active and resolved flags", async () => {
    const { container } = render(
      <RiskFlagsTab
        riskFlags={[
          { id: "f1", user_id: "u1", reason: "Mentioned self-harm", resolved: false, created_at: new Date().toISOString() },
          { id: "f2", user_id: "u2", reason: "Repeated crisis language", resolved: true, created_at: new Date().toISOString() },
        ]}
        profiles={[
          { id: "u1", email: "u1@example.com", nickname: "User One", strikes_count: 0, created_at: new Date().toISOString() },
          { id: "u2", email: "u2@example.com", nickname: "User Two", strikes_count: 0, created_at: new Date().toISOString() },
        ]}
        onResolveFlag={vi.fn()}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
