import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

import { CognitiveDistortionsGuide } from "../CognitiveDistortionsGuide";

describe("CognitiveDistortionsGuide accessibility", () => {
  it("has no axe violations with a distortion expanded", async () => {
    const { container } = render(<CognitiveDistortionsGuide />);
    fireEvent.click(screen.getByText(/All-or-nothing thinking/));
    await screen.findByText(/total failure/);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
