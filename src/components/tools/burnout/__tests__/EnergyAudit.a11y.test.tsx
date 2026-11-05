import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Task #198 accessibility retrofit sweep.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      insert: () => Promise.resolve({ data: null, error: null }),
    }),
  },
}));

import { EnergyAudit } from "../EnergyAudit";

describe("EnergyAudit accessibility", () => {
  it("has no axe violations with a drain and a gain added", async () => {
    const { container } = render(<EnergyAudit />);

    const drainsHeading = await screen.findByText(/Energy Drains/);
    fireEvent.click(drainsHeading.closest("div")!.querySelector("button")!);
    fireEvent.click(await screen.findByText("Meetings"));

    const gainsHeading = screen.getByText(/Energy Gains/);
    fireEvent.click(gainsHeading.closest("div")!.querySelector("button")!);
    fireEvent.click(await screen.findByText("Sleep"));

    await waitFor(() => expect(screen.getByText(/Energy Drains \(1\)/)).toBeInTheDocument());

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
