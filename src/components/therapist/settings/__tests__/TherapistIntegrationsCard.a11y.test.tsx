import { describe, it, expect } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";
import { TherapistIntegrationsCard } from "../TherapistIntegrationsCard";

describe("TherapistIntegrationsCard accessibility", () => {
  it("says video is built in, offers no dead Connect buttons, and has no axe violations", async () => {
    const { container } = render(<TherapistIntegrationsCard />);
    expect(screen.getByText(/video calls/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /connect/i })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });
});
