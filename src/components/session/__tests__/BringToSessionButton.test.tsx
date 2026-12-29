import { describe, it, expect, vi, beforeEach } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

const mockUser = vi.hoisted(() => ({ id: "client-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, loading: false }) }));

const link = vi.hoisted(() => ({ hasTherapist: true }));
vi.mock("@/hooks/useLinkedTherapist", () => ({
  useLinkedTherapist: () => ({ hasTherapist: link.hasTherapist, loading: false, therapists: [] }),
}));

const insert = vi.hoisted(() => vi.fn(async () => ({ error: null })));
// addSessionTopic looks up the active connection, then saves an agenda item on it.
const connectionQuery = vi.hoisted(() => {
  const q: Record<string, unknown> = {};
  for (const m of ["select", "eq", "order", "limit"]) q[m] = () => q;
  q.maybeSingle = async () => ({ data: { id: "tc-1" }, error: null });
  return q;
});
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: (table: string) => (table === "therapist_clients" ? connectionQuery : { insert }) },
}));

import { BringToSessionButton } from "../BringToSessionButton";

describe("BringToSessionButton", () => {
  beforeEach(() => { insert.mockClear(); link.hasTherapist = true; });

  it("is hidden for people without a connected therapist", () => {
    link.hasTherapist = false;
    render(<BringToSessionButton text="My worry" source="worry_tree" />);
    expect(screen.queryByRole("button", { name: /next session/i })).toBeNull();
  });

  it("hides its question too, so nobody without a therapist is asked about a next session", () => {
    link.hasTherapist = false;
    render(<BringToSessionButton prompt="Want to remember this for your next session?" text="Hard day" source="check_in" />);
    expect(screen.queryByText(/next session/i)).toBeNull();
    link.hasTherapist = true;
    render(<BringToSessionButton prompt="Want to remember this for your next session?" text="Hard day" source="check_in" />);
    expect(screen.getByText("Want to remember this for your next session?")).toBeInTheDocument();
  });

  it("can be a plain line in a list", async () => {
    const { container } = render(<BringToSessionButton row text="Hard day" source="check_in" />);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: "Bring to my next session" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Added for your next session" })).toBeDisabled());
  });

  it("saves a shared note with its source for connected people", async () => {
    const { container } = render(<BringToSessionButton text="  Exams   next week " source="worry_tree" />);
    const button = screen.getByRole("button", { name: "Bring to my next session" });
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole("button", { name: "Added for your next session" })).toBeDisabled());
    expect(insert).toHaveBeenCalledWith({
      therapist_client_id: "tc-1",
      author_user_id: "client-1",
      text: "Exams next week",
      source: "worry_tree",
    });
  });
});
