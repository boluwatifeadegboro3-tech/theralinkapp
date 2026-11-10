import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ delete: () => ({ eq: () => Promise.resolve({ error: null }) }) }) },
}));

import { PrivacySettings } from "../PrivacySettings";

describe("PrivacySettings accessibility", () => {
  it("has no axe violations with the clear-history confirmation dialog open", async () => {
    const { container } = render(<PrivacySettings userId="user-1" userEmail="user1@example.com" />);

    fireEvent.click(screen.getByRole("button", { name: /clear/i }));
    const dialog = await screen.findByRole("dialog");

    expect(await axe(container)).toHaveNoViolations();
    expect(await axe(dialog)).toHaveNoViolations();
  });
});
