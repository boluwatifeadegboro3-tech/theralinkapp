import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: () => Promise.resolve({ data: "tok_abc123", error: null }) },
}));

import { TherapistInviteLinkCard } from "../TherapistInviteLinkCard";

describe("TherapistInviteLinkCard accessibility", () => {
  it("has no axe violations once expanded with the link/code loaded", async () => {
    const { container } = render(<TherapistInviteLinkCard />);
    fireEvent.click(screen.getByRole("button", { name: /toggle/i }));
    expect(await screen.findByDisplayValue(/invite\/tok_abc123/)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
