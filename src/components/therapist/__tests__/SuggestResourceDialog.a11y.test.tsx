import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const insert = vi.hoisted(() => vi.fn());
const invoke = vi.hoisted(() => vi.fn(() => Promise.resolve({ data: null, error: null })));
const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    functions: { invoke },
    from: (table: string) => table === "therapist_assignments"
      ? { insert: (row: unknown) => { insert(row); return { select: () => ({ single: () => Promise.resolve({ data: { id: "a1" }, error: null }) }) }; } }
      : { select: () => ({ order: () => Promise.resolve({ data: [] }), eq: () => ({ order: () => Promise.resolve({ data: [] }) }) }) },
  },
}));

import { SuggestResourceDialog } from "../SuggestResourceDialog";

Element.prototype.scrollIntoView = vi.fn();

describe("Sharing with one client", () => {
  it("is the same record as an assigned exercise, with a due date, and notifies the client", async () => {
    const { container } = render(
      <SuggestResourceDialog open onOpenChange={vi.fn()} clientId="client-1" clientName="Jordan" />,
    );
    fireEvent.change(screen.getByPlaceholderText(/title/i), { target: { value: "A 15-minute walk after work" } });
    fireEvent.change(container.ownerDocument.querySelector('input[type="date"]')!, { target: { value: "2030-01-10" } });
    expect(await axe(container.ownerDocument.body)).toHaveNoViolations();

    expect(screen.getByRole("heading", { name: "Share with Jordan" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^preview$/i }));
    expect(await screen.findByText(/This is what Jordan will see/)).toBeInTheDocument();
    expect(await axe(container.ownerDocument.body)).toHaveNoViolations();
    fireEvent.click(await screen.findByRole("button", { name: /^send$/i }));

    await waitFor(() => expect(insert).toHaveBeenCalledTimes(1));
    expect(insert.mock.calls[0][0]).toMatchObject({
      therapist_id: "therapist-1", client_id: "client-1", assignment_type: "custom",
      title: "A 15-minute walk after work", due_date: "2030-01-10",
    });
    expect(invoke).toHaveBeenCalledWith("notify-client-assignment", { body: { assignmentIds: ["a1"] } });
  });

  it("can be sent straight away without the preview", async () => {
    insert.mockClear();
    render(<SuggestResourceDialog open onOpenChange={vi.fn()} clientId="client-1" clientName="Jordan" />);
    fireEvent.change(screen.getByPlaceholderText(/title/i), { target: { value: "Read before Thursday" } });
    fireEvent.click(screen.getByRole("button", { name: /^send$/i }));
    await waitFor(() => expect(insert).toHaveBeenCalledTimes(1));
  });
});
