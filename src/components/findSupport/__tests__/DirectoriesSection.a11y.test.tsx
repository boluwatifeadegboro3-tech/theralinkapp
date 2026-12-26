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

import { fireEvent } from "@/test/test-utils";
import { CompactDirectories } from "../DirectoriesSection";

describe("CompactDirectories", () => {
  it("stays folded until opened, but starts open when the page points to it", async () => {
    const { container, rerender } = render(<main><CompactDirectories /></main>);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(await axe(container)).toHaveNoViolations();
    rerender(<main><CompactDirectories startOpen /></main>);
    expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  });

  it("lists one region as rows and switches region from Other countries, with no axe violations", async () => {
    const { container } = render(<main><CompactDirectories /></main>);
    fireEvent.click(screen.getByRole("button", { name: /directories/i }));
    fireEvent.click(screen.getByRole("button", { name: /other countries/i }));
    const buttons = screen.getAllByRole("button").filter((b) => !/other countries|directories/i.test(b.textContent ?? ""));
    expect(buttons.length).toBeGreaterThan(0);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(buttons[0]);
    expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  });
});
