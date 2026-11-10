import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "user-1", email: "user1@example.com" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { ClientDataExportCard } from "../ClientDataExportCard";

describe("ClientDataExportCard accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(<ClientDataExportCard />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
