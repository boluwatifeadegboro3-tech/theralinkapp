import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import "@/i18n";
import MentalHealthApp from "../MentalHealthApp";

describe("Mental health app explainer page", () => {
  it("has one main heading and no accessibility violations", async () => {
    const { container } = render(<MentalHealthApp />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("links to crisis support from the limits section", () => {
    render(<MentalHealthApp />);
    expect(screen.getByRole("link", { name: "Get help" })).toHaveAttribute("href", "/get-help");
  });
});
