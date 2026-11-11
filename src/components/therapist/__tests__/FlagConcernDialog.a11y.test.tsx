import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/lib/invokeFn", () => ({ invokeFn: vi.fn().mockResolvedValue({ data: { ok: true }, error: null }) }));

import { FlagConcernDialog } from "../FlagConcernDialog";

describe("FlagConcernDialog accessibility", () => {
  it("has no axe violations open, with its real note field and actions showing", async () => {
    const { container } = render(
      <FlagConcernDialog
        open
        onOpenChange={vi.fn()}
        clientUserId="client-1"
        clientName="Jordan"
      />,
    );

    // Confirms the real content (not a stub) is what gets axe-checked.
    expect(screen.getByText(/Flag a concern about Jordan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/What's concerning you\?/i)).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("disables submit until a note is entered — never a bare, unexplained flag", async () => {
    render(
      <FlagConcernDialog
        open
        onOpenChange={vi.fn()}
        clientUserId="client-1"
        clientName="Jordan"
      />,
    );
    const submit = screen.getByRole("button", { name: /flag a concern/i });
    expect(submit).toBeDisabled();
  });
});
