import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

import { ClientHelpSupportCard } from "../ClientHelpSupportCard";

describe("ClientHelpSupportCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<ClientHelpSupportCard />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
