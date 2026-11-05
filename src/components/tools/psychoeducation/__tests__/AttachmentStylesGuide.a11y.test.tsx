import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

import { AttachmentStylesGuide } from "../AttachmentStylesGuide";

describe("AttachmentStylesGuide accessibility", () => {
  it("has no axe violations with a style's traits expanded", async () => {
    const { container } = render(<AttachmentStylesGuide />);
    fireEvent.click(screen.getByText("Secure"));
    await screen.findByText("Trusts others and themselves");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
