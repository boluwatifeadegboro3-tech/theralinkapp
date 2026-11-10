import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { ProposeSessionDialog } from "../ProposeSessionDialog";

describe("ProposeSessionDialog accessibility", () => {
  it("has no axe violations with the date picker for slot 1 open", async () => {
    const { container } = render(
      <ProposeSessionDialog open onOpenChange={vi.fn()} therapistClientId="tc-1" clientName="Jordan" />,
    );
    fireEvent.click(screen.getAllByText(/pick date/i)[0]);
    expect(await screen.findByRole("grid")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
