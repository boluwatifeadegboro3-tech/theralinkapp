import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";
import { WelcomeFirstStepCard } from "../WelcomeFirstStepCard";

describe("WelcomeFirstStepCard", () => {
  it("greets by name, points to the first step, and can be closed", async () => {
    const onShowSteps = vi.fn();
    const onDismiss = vi.fn();
    const { container } = render(<WelcomeFirstStepCard nickname="Ada" onShowSteps={onShowSteps} onDismiss={onDismiss} />);
    expect(screen.getByRole("heading", { name: /Welcome, Ada/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show my first step" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onShowSteps).toHaveBeenCalledTimes(1);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
