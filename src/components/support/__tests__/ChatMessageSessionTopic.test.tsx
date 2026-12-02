import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen } from "@/test/test-utils";

vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: { id: "client-1" }, loading: false }) }));
const link = vi.hoisted(() => ({ hasTherapist: true }));
vi.mock("@/hooks/useLinkedTherapist", () => ({
  useLinkedTherapist: () => ({ hasTherapist: link.hasTherapist, loading: false, therapists: [] }),
}));

import { ChatMessage } from "../ChatMessage";

const message = { id: "m1", role: "user" as const, content: "Work has been crushing me all week", timestamp: new Date() };

describe("ChatMessage: bring to my next session", () => {
  it("offers it under the person's message when they have a therapist", async () => {
    link.hasTherapist = true;
    const { container } = render(<ChatMessage message={message} offerSessionTopic />);
    expect(screen.getByRole("button", { name: "Bring to my next session" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("stays hidden without a therapist, or when not offered", () => {
    link.hasTherapist = false;
    const { unmount } = render(<ChatMessage message={message} offerSessionTopic />);
    expect(screen.queryByRole("button", { name: /next session/i })).toBeNull();
    unmount();
    link.hasTherapist = true;
    render(<ChatMessage message={message} />);
    expect(screen.queryByRole("button", { name: /next session/i })).toBeNull();
  });
});
