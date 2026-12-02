import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import "@/i18n"; // real i18next init so t() resolves real English copy, not raw keys
import { ConceptHero } from "../ConceptHero";

// Client-first: one promise and one no-account action. Therapists and
// organisations get a quiet link instead of an equal-weight audience picker.
const renderHero = (audience: "client" | "therapist") => {
  const onAudienceChange = vi.fn();
  const utils = render(<ConceptHero audience={audience} onAudienceChange={onAudienceChange} />);
  return { ...utils, onAudienceChange };
};

describe("ConceptHero", () => {
  it("leads clients with a reset that needs no account, then the free space", () => {
    renderHero("client");
    expect(screen.queryAllByRole("tab")).toHaveLength(0);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/too much/i);
    expect(screen.getByRole("link", { name: /60-second reset/i })).toHaveAttribute("href", "/moments/overwhelmed");
    expect(screen.getByRole("link", { name: /create my free space/i })).toHaveAttribute("href", "/onboarding");
    expect(screen.getByRole("link", { name: /for organisations/i })).toHaveAttribute("href", "/organisations");
  });

  it("switches to the therapist view and back", () => {
    const { onAudienceChange, unmount } = renderHero("client");
    fireEvent.click(screen.getByRole("button", { name: /i'm a therapist/i }));
    expect(onAudienceChange).toHaveBeenCalledWith("therapist");
    unmount();

    const therapist = renderHero("therapist");
    expect(screen.getByRole("link", { name: /create your therapist account/i })).toHaveAttribute("href", "/auth?mode=signup");
    fireEvent.click(screen.getByRole("button", { name: /support for yourself/i }));
    expect(therapist.onAudienceChange).toHaveBeenCalledWith("client");
  });

  it("has no axe violations in either view", async () => {
    const client = renderHero("client");
    expect(await axe(client.container)).toHaveNoViolations();
    client.unmount();
    const therapist = renderHero("therapist");
    expect(await axe(therapist.container)).toHaveNoViolations();
  });
});
