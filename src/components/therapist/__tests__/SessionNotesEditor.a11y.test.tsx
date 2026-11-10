import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent } from "@/test/test-utils";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ data: null, error: null }) }) },
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { SessionNotesEditor } from "../SessionNotesEditor";

describe("SessionNotesEditor accessibility", () => {
  it("has no axe violations in SOAP mode with a theme selected and an action item added", async () => {
    const { container } = render(<SessionNotesEditor therapistId="t1" clientId="c1" />);
    fireEvent.click(screen.getByText("SOAP format"));
    fireEvent.click(screen.getAllByText(/anxiety/i)[0]);

    const actionInput = screen.getByPlaceholderText(/add action item/i);
    fireEvent.change(actionInput, { target: { value: "Practice grounding" } });
    fireEvent.keyDown(actionInput, { key: "Enter" });
    expect(await screen.findByText("Practice grounding")).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
