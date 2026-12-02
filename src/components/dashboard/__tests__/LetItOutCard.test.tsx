import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

import { LetItOutCard, CheckInPromptCard } from "../LetItOutCard";

describe("LetItOutCard", () => {
  it("offers talking and writing, with no a11y violations", async () => {
    const { container } = render(<LetItOutCard />);
    expect(screen.getByRole("heading", { name: "Carrying something?" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Talk it through" })).toHaveAttribute("href", "/thera");
    expect(screen.getByRole("link", { name: "Write it out" })).toHaveAttribute("href", "/journal/new");
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("CheckInPromptCard", () => {
  it("links to the check-in, with no a11y violations", async () => {
    const { container } = render(<CheckInPromptCard />);
    expect(screen.getByRole("link", { name: /How are you today\?/ })).toHaveAttribute("href", "/check-in");
    expect(await axe(container)).toHaveNoViolations();
  });
});
