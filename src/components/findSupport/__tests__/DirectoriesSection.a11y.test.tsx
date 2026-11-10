import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { DirectoriesSection } from "../DirectoriesSection";

describe("DirectoriesSection accessibility", () => {
  it("has no axe violations with the UK region expanded (its directory links showing)", async () => {
    const { container } = render(
      <DirectoriesSection
        forestDeep="#114"
        forest="#225"
        sage="#9c9"
        cream="#fff"
        ink="#000"
        inkSoft="#333"
        defaultOpenRegion="uk"
      />,
    );
    expect(await screen.findByText("BACP")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
