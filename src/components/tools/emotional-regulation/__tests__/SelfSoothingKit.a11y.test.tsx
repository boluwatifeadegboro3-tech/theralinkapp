import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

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

import { SelfSoothingKit } from "../SelfSoothingKit";

describe("SelfSoothingKit accessibility", () => {
  it("has no axe violations with items added to a sense category", async () => {
    const { container } = render(<SelfSoothingKit />);

    const defaultChip = await screen.findAllByText(/^\+ /);
    fireEvent.click(defaultChip[0]);

    await waitFor(() => expect(screen.getAllByText(/^\+ /).length).toBeLessThan(defaultChip.length));

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
