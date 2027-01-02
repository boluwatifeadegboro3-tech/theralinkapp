import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

const saved = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: (row: unknown) => { saved(row); return Promise.resolve({ data: null, error: null }); } }) },
}));

import { SessionNotesEditor } from "../SessionNotesEditor";

describe("SessionNotesEditor accessibility", () => {
  it("opens ready to write, and saves each agreed line as its own step", async () => {
    const { container } = render(<SessionNotesEditor therapistId="t1" clientId="c1" startWith="“Rough Sunday.”" />);
    expect(screen.getByLabelText("What they said")).toHaveValue("“Rough Sunday.”\n\n");
    fireEvent.change(screen.getByLabelText("What you agreed"), { target: { value: "Say no once\n\n Call Priya " } });
    fireEvent.change(screen.getByLabelText("Focus next time"), { target: { value: "How it went" } });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Save note" }));
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ action_items: ["Say no once", "Call Priya"], next_session_focus: "How it went" }));
  });

  it("opens on SOAP, and changing to free text and back loses nothing", async () => {
    const { container } = render(<SessionNotesEditor therapistId="t1" clientId="c1" />);
    expect(screen.getByRole("button", { name: "SOAP" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(screen.getByLabelText("What they said"), { target: { value: "Slept badly" } });
    fireEvent.change(screen.getByLabelText("Plan"), { target: { value: "Diary" } });
    fireEvent.click(screen.getByRole("button", { name: "Free text" }));
    const box = screen.getByLabelText("What you talked about") as HTMLTextAreaElement;
    expect(box.value).toContain("Slept badly");
    expect(box.value).toContain("Diary");
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "SOAP" }));
    expect(screen.getByLabelText("What they said")).toHaveValue("Slept badly");
    expect(screen.getByLabelText("Plan")).toHaveValue("Diary");
  });

  it("has no axe violations in SOAP mode with a theme selected", async () => {
    const { container } = render(<SessionNotesEditor therapistId="t1" clientId="c1" />);
    fireEvent.click(screen.getByRole("button", { name: "Add more detail" }));
    fireEvent.click(screen.getAllByText(/anxiety/i)[0]);
    expect(screen.getByLabelText("What they said")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
