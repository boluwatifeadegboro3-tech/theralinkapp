import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { AdminHeader } from "../AdminHeader";

describe("AdminHeader accessibility", () => {
  it("has no axe violations while loading (spinning refresh icon-only button)", async () => {
    const { container } = render(<AdminHeader loading={true} onRefresh={vi.fn()} atHome={false} onSearch={vi.fn()} />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
