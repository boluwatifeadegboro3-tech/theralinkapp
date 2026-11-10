import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getSession: () => Promise.resolve({ data: { session: null } }) }, functions: { invoke: vi.fn() } },
}));

import { TherapistDeleteAccountCard } from "../TherapistDeleteAccountCard";

describe("TherapistDeleteAccountCard accessibility", () => {
  it("has no axe violations once the confirmation dialog is open", async () => {
    const { container } = render(<TherapistDeleteAccountCard />);
    fireEvent.click(screen.getByRole("button", { name: /delete my account/i }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText(/confirmation/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
