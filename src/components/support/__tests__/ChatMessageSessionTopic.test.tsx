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

describe("ChatMessage: a Moment that helped before", () => {
  it("shows a Moment card for a known Moment and a plain chip for the rest", async () => {
    const onChipClick = vi.fn();
    const ai = { id: "m2", role: "assistant" as const, content: "Last week this helped.", timestamp: new Date(), chips: ["I'm overthinking::moment:overthinking", "Keep talking"] };
    const { container } = render(<ChatMessage message={ai} onChipClick={onChipClick} />);
    const card = screen.getByRole("button", { name: /I'm overthinking/ });
    expect(screen.getByRole("button", { name: "Keep talking" })).toBeInTheDocument();
    expect(screen.queryByText(/::moment/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    card.click();
    expect(onChipClick).toHaveBeenCalledWith("I'm overthinking::moment:overthinking");
  });
});
