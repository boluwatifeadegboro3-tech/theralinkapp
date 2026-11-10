import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }) }) },
}));

import { LanguageSettings } from "../LanguageSettings";

describe("LanguageSettings accessibility", () => {
  it("has no axe violations with the language dropdown open", async () => {
    const { container } = render(<LanguageSettings />);

    const trigger = screen.getByRole("button");
    fireEvent.pointerDown(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.pointerUp(trigger, { button: 0, pointerType: "mouse" });
    fireEvent.click(trigger);
    const menu = await screen.findByRole("menu");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(menu)).toHaveNoViolations();
  });
});
