import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { ShortCheckInOffer } from "../ShortCheckInOffer";

describe("ShortCheckInOffer", () => {
  it("lets someone stop or keep going, with no a11y violations", async () => {
    const onStop = vi.fn();
    const onKeepGoing = vi.fn();
    const { container } = render(<ShortCheckInOffer onStop={onStop} onKeepGoing={onKeepGoing} />);
    fireEvent.click(screen.getByRole("button", { name: "Stop here" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep talking" }));
    expect(onStop).toHaveBeenCalledTimes(1);
    expect(onKeepGoing).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
