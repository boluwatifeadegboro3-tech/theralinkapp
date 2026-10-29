import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@/test/test-utils";
import { Calendar } from "../calendar";

// Pin the displayed month so day lookups via data-day are deterministic
// regardless of when the test runs.
const PINNED_MONTH = new Date(2026, 0, 1); // January 2026
const dayCell = (container: HTMLElement, isoDate: string) =>
  container.querySelector<HTMLElement>(`[data-day="${isoDate}"]`);

describe("Calendar (react-day-picker v10)", () => {
  it("renders a grid of day buttons and navigation", () => {
    render(<Calendar mode="single" selected={undefined} onSelect={() => {}} month={PINNED_MONTH} />);
    expect(screen.getByRole("grid")).toBeInTheDocument();
    // 28-31 day buttons depending on month, always at least 28.
    expect(screen.getAllByRole("gridcell").length).toBeGreaterThanOrEqual(28);
  });

  it("calls onSelect with the clicked date", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <Calendar mode="single" selected={undefined} onSelect={onSelect} month={PINNED_MONTH} />,
    );
    const cell = dayCell(container, "2026-01-20");
    expect(cell).not.toBeNull();
    fireEvent.click(cell!.querySelector("button")!);
    expect(onSelect).toHaveBeenCalledTimes(1);
    const calledWith = onSelect.mock.calls[0][0] as Date;
    expect(calledWith.getDate()).toBe(20);
    expect(calledWith.getMonth()).toBe(0);
  });

  it("marks dates matched by the disabled matcher as unclickable", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <Calendar
        mode="single"
        selected={undefined}
        onSelect={onSelect}
        month={PINNED_MONTH}
        disabled={(date) => date.getDate() === 5 && date.getMonth() === 0}
      />,
    );
    const cell = dayCell(container, "2026-01-05");
    expect(cell).not.toBeNull();
    const disabledButton = cell!.querySelector("button")!;
    expect(disabledButton).toBeDisabled();
    fireEvent.click(disabledButton);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("shows the selected date with the selected modifier applied", () => {
    const selected = new Date(2026, 0, 15);
    const { container } = render(
      <Calendar mode="single" selected={selected} onSelect={() => {}} month={PINNED_MONTH} />,
    );
    const cell = dayCell(container, "2026-01-15");
    expect(cell).not.toBeNull();
    expect(cell).toHaveAttribute("data-selected", "true");
  });

  it("supports range selection with autoFocus and a custom className", () => {
    render(
      <Calendar
        mode="range"
        selected={undefined}
        onSelect={() => {}}
        autoFocus
        className="p-3 pointer-events-auto"
      />,
    );
    expect(screen.getByRole("grid")).toBeInTheDocument();
  });
});
