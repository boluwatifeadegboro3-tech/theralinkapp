import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, waitFor } from "@/test/test-utils";

vi.mock("@/hooks/useAiConsent", () => ({
  useAiConsent: () => ({
    settings: {
      ai_features_enabled: true,
      ai_personalization_enabled: true,
      ai_memory_enabled: false,
      ai_therapist_sharing_enabled: true,
      ai_toolkit_sharing_enabled: false,
    },
    loading: false,
    update: vi.fn(),
  }),
}));

import { AiConsentSettings } from "../AiConsentSettings";

describe("AiConsentSettings accessibility", () => {
  it("has no axe violations with real settings loaded, after the practice-sharing switch moved to Privacy", async () => {
    const { container } = render(<AiConsentSettings />);

    await waitFor(() => expect(screen.getAllByRole("switch").length).toBe(4));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
