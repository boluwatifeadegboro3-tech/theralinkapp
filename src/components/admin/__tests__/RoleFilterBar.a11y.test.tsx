import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { RoleFilterBar } from "../RoleFilterBar";

describe("RoleFilterBar accessibility", () => {
  it("has no axe violations with a non-default filter selected", async () => {
    const { container } = render(
      <RoleFilterBar
        roleFilter="therapist"
        roleCounts={{ all: 40, user: 20, moderator: 3, therapist: 10, enterprise_admin: 2, partner: 4, admin: 1 }}
        onFilterChange={vi.fn()}
      />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
