import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { TherapistEmptyState } from "../TherapistEmptyState";

describe("TherapistEmptyState accessibility", () => {
  it("has no axe violations", async () => {
    const { container } = render(
      <TherapistEmptyState onAddFirstClient={vi.fn()} onBrowseAnyway={vi.fn()} />,
    );
    expect(screen.getByRole("button", { name: /add your first client/i })).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
