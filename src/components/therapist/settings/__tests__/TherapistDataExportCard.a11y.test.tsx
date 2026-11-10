import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "therapist-1", email: "th1@example.com" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { TherapistDataExportCard } from "../TherapistDataExportCard";

describe("TherapistDataExportCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<TherapistDataExportCard />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
