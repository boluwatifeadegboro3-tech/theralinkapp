import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

import { TheraCrisisDialog } from "../TheraCrisisDialog";

const props = {
  open: true,
  onOpenChange: vi.fn(),
  onGetHelp: vi.fn(),
  onContinue: vi.fn(),
};

describe("TheraCrisisDialog", () => {
  it("says plainly that no one is monitoring, and shows crisis routes", () => {
    render(<TheraCrisisDialog {...props} hasTherapist={false} />);
    expect(screen.getByText(/No one at Theralink is watching this conversation/i)).toBeInTheDocument();
    expect(screen.queryByText(/your therapist will get a short note/i)).not.toBeInTheDocument();
    // The old dialog hard-coded UK numbers for everyone.
    expect(screen.queryByText(/Samaritans: 116 123/)).not.toBeInTheDocument();
  });

  it("tells someone with a therapist that the therapist gets a note, and when", () => {
    render(<TheraCrisisDialog {...props} hasTherapist />);
    expect(screen.getByText(/your therapist will get a short note/i)).toBeInTheDocument();
    expect(screen.getByText(/may not see it for hours or days/i)).toBeInTheDocument();
  });

  it("calls the right handler for each choice", () => {
    const onGetHelp = vi.fn();
    const onContinue = vi.fn();
    render(<TheraCrisisDialog {...props} hasTherapist={false} onGetHelp={onGetHelp} onContinue={onContinue} />);
    fireEvent.click(screen.getByRole("button", { name: /view all crisis resources/i }));
    fireEvent.click(screen.getByRole("button", { name: /continue chatting with thera anyway/i }));
    expect(onGetHelp).toHaveBeenCalledTimes(1);
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("has no axe violations when open with the therapist note showing", async () => {
    render(<TheraCrisisDialog {...props} hasTherapist />);
    const results = await axe(document.body);
    expect(results).toHaveNoViolations();
  });
});
