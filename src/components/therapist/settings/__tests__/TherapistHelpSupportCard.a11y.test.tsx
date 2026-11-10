import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ signOut: vi.fn() }) }));

import { TherapistHelpSupportCard } from "../TherapistHelpSupportCard";

describe("TherapistHelpSupportCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<TherapistHelpSupportCard />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
