import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("../TherapistInviteLinkCard", () => ({
  TherapistInviteLinkCard: () => <div data-testid="invite-link-card" />,
}));

import { AddClientDialog } from "../AddClientDialog";

describe("AddClientDialog accessibility", () => {
  it("has no axe violations with the form filled in (invalid email branch showing)", async () => {
    const { container } = render(
      <AddClientDialog open onOpenChange={vi.fn()} onAdd={vi.fn()} isInviting={false} />,
    );
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: "Jordan" } });
    fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "not-an-email" } });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
