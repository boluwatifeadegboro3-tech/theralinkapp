import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("next-themes", () => ({ useTheme: () => ({ setTheme: vi.fn() }) }));
vi.mock("@/hooks/useElevenLabsAudio", () => ({
  useElevenLabsAudio: () => ({ isPlaying: false, isLoading: false, error: null, play: vi.fn(), stop: vi.fn() }),
}));

import { AppearanceSettings } from "../AppearanceSettings";

describe("AppearanceSettings accessibility", () => {
  it("has no axe violations with dark theme and large text size selected", async () => {
    const { container } = render(
      <AppearanceSettings theme="dark" onThemeChange={vi.fn()} textSize="large" onTextSizeChange={vi.fn()} />
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
