import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: null }) }) }) }) },
}));

import { LanguageSettings } from "../LanguageSettings";

describe("LanguageSettings", () => {
  it("has no axe violations with the list showing", async () => {
    const { container } = render(<LanguageSettings />);
    expect(screen.getByText("Français")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("finds a language by searching a country", () => {
    render(<LanguageSettings />);
    fireEvent.change(screen.getByRole("textbox", { name: /search your country/i }), { target: { value: "Nigeria" } });
    expect(screen.getByText("English (UK)")).toBeInTheDocument();
    expect(screen.queryByText("Français")).not.toBeInTheDocument();
  });
});
