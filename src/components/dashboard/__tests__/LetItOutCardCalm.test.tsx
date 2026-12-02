import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/lib/auth", async (orig) => ({
  ...(await orig<typeof import("@/lib/auth")>()),
  useAuth: () => ({ user: { id: "u1" } }),
}));

import { LetItOutCard } from "../LetItOutCard";

describe("LetItOutCard on Home", () => {
  it("shows Talk, Write and Calm now as one row of tiles, with no a11y violations", async () => {
    const { container } = render(<LetItOutCard />, { initialEntries: ["/dashboard"] });
    expect(screen.getByRole("link", { name: "Talk it through" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Write it out" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Calm now" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
