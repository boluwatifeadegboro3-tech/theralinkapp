import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const { saveMomentCheckIn } = vi.hoisted(() => ({
  saveMomentCheckIn: vi.fn(),
}));

vi.mock("@/lib/momentCheckIn", () => ({ saveMomentCheckIn }));
vi.mock("@/lib/auth", () => ({
  useAuth: () => ({ user: { id: "user-1" } }),
}));

import { SaveAsMomentButton } from "../SaveAsMomentButton";

describe("SaveAsMomentButton", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    saveMomentCheckIn.mockResolvedValue({ data: null, error: null });
  });

  it("renders nothing when there's no text to save", () => {
    const { container } = render(<SaveAsMomentButton text="   " />);
    expect(container).toBeEmptyDOMElement();
  });

  it("saves the given text as a moment check-in with no momentType on click", async () => {
    render(<SaveAsMomentButton text="felt anxious about the exam" />);
    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => expect(saveMomentCheckIn).toHaveBeenCalledWith({
      userId: "user-1",
      freeText: "felt anxious about the exam",
    }));
  });

  it("shows a saved state and does not fire twice on repeated clicks", async () => {
    render(<SaveAsMomentButton text="felt anxious about the exam" />);
    const button = screen.getByRole("button");
    fireEvent.click(button);
    await waitFor(() => expect(saveMomentCheckIn).toHaveBeenCalledTimes(1));

    fireEvent.click(button);
    expect(saveMomentCheckIn).toHaveBeenCalledTimes(1);
  });

  it("iconOnly hides the visible label but keeps the title", () => {
    render(<SaveAsMomentButton text="felt anxious" iconOnly />);
    const button = screen.getByRole("button");
    expect(button.textContent).toBe("");
    expect(button).toHaveAttribute("title");
  });
});
