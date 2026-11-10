import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({
  useAuth: () => ({
    user: { id: "user-1" },
    profile: { pronouns: "she/her", nickname: "Jamie", tone_preferences: ["direct", "shorter_replies"] },
    refreshProfile: vi.fn(),
  }),
}));
vi.mock("@/hooks/useProfileAutosave", () => ({ useProfileAutosave: () => "saved" }));

import { ToneSettings } from "../ToneSettings";

describe("ToneSettings accessibility", () => {
  it("has no axe violations with pronouns and tone options selected, including a disabled tone button at the max", async () => {
    const { container } = render(<ToneSettings />);

    // Confirms the real (non-empty) branch rendered before checking a11y.
    await screen.findByText("she/her");

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
