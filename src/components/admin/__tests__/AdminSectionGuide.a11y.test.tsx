import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen } from "@/test/test-utils";

import { AdminSectionGuide } from "../AdminSectionGuide";

describe("AdminSectionGuide accessibility", () => {
  it("has no axe violations with the disclosure expanded and its real guide text showing", async () => {
    const { container } = render(<AdminSectionGuide guideKey="users" />);

    fireEvent.click(screen.getByText(/about this section/i));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
