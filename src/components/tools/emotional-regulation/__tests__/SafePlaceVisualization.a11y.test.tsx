import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({ eq: () => ({ eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }) }) }),
    }),
  },
}));
vi.mock("@/lib/toolEntry", () => ({ saveToolEntry: vi.fn().mockResolvedValue({ error: null }) }));

import { SafePlaceVisualization } from "../SafePlaceVisualization";

describe("SafePlaceVisualization accessibility", () => {
  it("has no axe violations on the first sense prompt step", async () => {
    const { container } = render(<SafePlaceVisualization />);
    fireEvent.click(await screen.findByRole("button", { name: /begin/i }));

    const textarea = await screen.findByRole("textbox");
    fireEvent.change(textarea, { target: { value: "A quiet beach at sunset" } });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
