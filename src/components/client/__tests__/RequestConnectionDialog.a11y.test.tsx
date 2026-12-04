import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: () => Promise.resolve({ data: "req-1", error: null }) },
}));
vi.mock("@/lib/notifyConnectionRequest", () => ({ notifyTherapistOfConnectionRequest: vi.fn() }));

import { RequestConnectionDialog } from "../RequestConnectionDialog";

describe("RequestConnectionDialog accessibility", () => {
  it("has no axe violations with the intake form filled in and consent checked", async () => {
    const { container } = render(
      <RequestConnectionDialog
        open
        onOpenChange={vi.fn()}
        therapistUserId="therapist-1"
        therapistName="Dr. Smith"
        onSubmitted={vi.fn()}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText(/anxiety that's been building/i), {
      target: { value: "Feeling anxious about work" },
    });
    fireEvent.click(screen.getAllByRole("checkbox").find((c) => c.id !== "share-history-on-connect")!);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
