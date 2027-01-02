import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { TherapistFAQ } from "../TherapistFAQ";

describe("TherapistFAQ accessibility", () => {
  it("has no axe violations collapsed (the default)", async () => {
    const { container } = render(<TherapistFAQ />);
    expect(screen.getByText("Is Theralink GDPR and UK-DPA compliant?")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("has no axe violations with a question expanded, including its in-answer link", async () => {
    const { container } = render(<TherapistFAQ />);
    fireEvent.click(screen.getByText("Is Theralink GDPR and UK-DPA compliant?"));

    // The answer, with its embedded <privacy> link rendered via <Trans>,
    // only exists in the DOM once expanded.
    const link = await screen.findByRole("link", { name: /privacy policy/i });
    expect(link).toHaveAttribute("href", "/privacy-policy");

    expect(await axe(container)).toHaveNoViolations();
  });
});
