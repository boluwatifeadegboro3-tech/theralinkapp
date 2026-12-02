import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { ConceptHero } from "../ConceptHero";

// The selector is one tablist with three tabs: therapist, client, organisations.
const renderHero = (audience: "client" | "therapist") => {
  const onAudienceChange = vi.fn();
  render(<ConceptHero audience={audience} onAudienceChange={onAudienceChange} />);
  return { tabs: screen.getAllByRole("tab"), onAudienceChange };
};

describe("ConceptHero audience selector", () => {
  it("offers exactly three tabs, the chosen one marked selected", () => {
    const { tabs } = renderHero("client");
    expect(tabs).toHaveLength(3);
    expect(tabs[0].textContent).toMatch(/therapist/i);
    expect(tabs[1].textContent).toMatch(/wellbeing/i);
    expect(tabs[2].textContent).toMatch(/organisation/i);
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveAttribute("aria-selected", "false");
    expect(tabs[2]).toHaveAttribute("aria-selected", "false");
  });

  it("marks the therapist tab selected when that audience is showing", () => {
    const { tabs } = renderHero("therapist");
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[1]).toHaveAttribute("aria-selected", "false");
  });

  it("reports the audience the user picks", () => {
    const { tabs, onAudienceChange } = renderHero("client");
    fireEvent.click(tabs[0]);
    expect(onAudienceChange).toHaveBeenCalledWith("therapist");
  });

  it("moves focus between tabs with arrow keys, wrapping at the ends", () => {
    const { tabs } = renderHero("client");
    tabs[0].focus();
    fireEvent.keyDown(tabs[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabs[1]);
    fireEvent.keyDown(tabs[1], { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabs[2]);
    fireEvent.keyDown(tabs[2], { key: "ArrowRight" });
    expect(document.activeElement).toBe(tabs[0]);
    fireEvent.keyDown(tabs[0], { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tabs[2]);
  });

  it("jumps to the first and last tab with Home and End", () => {
    const { tabs } = renderHero("client");
    tabs[1].focus();
    fireEvent.keyDown(tabs[1], { key: "Home" });
    expect(document.activeElement).toBe(tabs[0]);
    fireEvent.keyDown(tabs[0], { key: "End" });
    expect(document.activeElement).toBe(tabs[2]);
  });

  it("has no axe violations", async () => {
    const { container } = render(<ConceptHero audience="client" onAudienceChange={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
