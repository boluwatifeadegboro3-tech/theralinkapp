import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn(() => Promise.resolve({ data: "abcdef123456abcdef", error: null })) },
}));

import { AddClientsCard } from "../AddClientsCard";
import { TherapistEmptyState } from "../TherapistEmptyState";

describe("AddClientsCard", () => {
  it("offers three ways to add clients and opens the invite link sheet with no axe violations", async () => {
    const onEmail = vi.fn();
    const onImport = vi.fn();
    const { container } = render(<AddClientsCard onInviteByEmail={onEmail} onImport={onImport} />);
    fireEvent.click(screen.getByRole("button", { name: /Invite by email/i }));
    fireEvent.click(screen.getByRole("button", { name: /Import a list/i }));
    expect(onEmail).toHaveBeenCalled();
    expect(onImport).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: /Share your invite link/i }));
    const dialog = await screen.findByRole("dialog", { name: /Your invite link/i });
    expect(await screen.findByDisplayValue(/invite\/abcdef/)).toBeInTheDocument();
    expect(await axe(dialog)).toHaveNoViolations();
  });

  it("keeps the example client folded on the first-run screen", async () => {
    const onExample = vi.fn();
    const { container } = render(<TherapistEmptyState onAddFirstClient={vi.fn()} onBrowseAnyway={vi.fn()} onTryExample={onExample} />);
    const details = container.querySelector("details")!;
    expect(details.open).toBe(false);
    details.open = true;
    fireEvent.click(screen.getByRole("button", { name: /Add example client/i }));
    expect(onExample).toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
