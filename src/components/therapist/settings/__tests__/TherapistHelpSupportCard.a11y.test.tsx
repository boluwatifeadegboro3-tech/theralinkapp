import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));

import { TherapistHelpSupportCard } from "../TherapistHelpSupportCard";

describe("TherapistHelpSupportCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<TherapistHelpSupportCard />);
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
