import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "therapist-1", email: "t@example.com" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { TherapistDataExportCard } from "../TherapistDataExportCard";

describe("TherapistDataExportCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<TherapistDataExportCard />);
    expect(screen.getByRole("button", { name: /download pdf/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
