import { beforeEach, describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { fireEvent, render, screen, waitFor } from "@/test/test-utils";
import { useSearchParams } from "react-router-dom";

const db = vi.hoisted(() => ({ update: vi.fn(), error: null as null | { message: string } }));
const mockUser = vi.hoisted(() => ({ id: "therapist-1" }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, refreshProfile: vi.fn() }) }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      const chain: any = {
        select: () => chain,
        eq: () => chain,
        maybeSingle: () => Promise.resolve({
          data: table === "profiles" ? { nickname: "Amara Okafor", short_bio: "I work with grief.", therapist_specialties: ["Grief"], public_focus_areas: ["Grief"], discoverable: true, discoverable_status: "approved", public_accepting_clients: true } : null,
          error: null,
        }),
        then: (ok: any) => Promise.resolve({ data: [], error: null }).then(ok),
        update: (v: unknown) => { db.update(v); return { eq: () => Promise.resolve({ data: null, error: db.error }) }; },
      };
      return chain;
    },
  },
}));

import { TherapistProfileView } from "../TherapistProfileView";

function Screen() {
  const [params] = useSearchParams();
  return <main><TherapistProfileView onNavigate={vi.fn()} initialSection={params.get("section") ?? undefined} /></main>;
}
const open = (path = "/therapist?view=profile") => render(<Screen />, { initialEntries: [path] });

beforeEach(() => { db.update.mockClear(); db.error = null; });

describe("TherapistProfileView", () => {
  it("shows one card that says what is missing, with no axe violations", async () => {
    const { container } = open();
    expect(await screen.findByRole("heading", { name: "Amara Okafor" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Hours.*Not added yet.*Add/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /About you.*I work with grief.*Edit/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(["identity", "clinical", "fit", "fees", "credentials"])("has no axe violations on the %s page with everything open", async (section) => {
    const { container } = open(`/therapist?view=profile&section=${section}`);
    await screen.findByText("More details");
    container.querySelectorAll("details").forEach((d) => { d.open = true; });
    expect(await axe(container)).toHaveNoViolations();
  });

  it("keeps spaces and new lines while typing a list, saves only what changed and returns to the card", async () => {
    open();
    fireEvent.click(await screen.findByRole("link", { name: /Areas I can help with/ }));
    const box = await screen.findByLabelText(/^Specialties/);
    fireEvent.change(box, { target: { value: "Grief\nStress at work\n" } });
    expect(box).toHaveValue("Grief\nStress at work\n");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("link", { name: /Grief, Stress at work/ })).toBeInTheDocument();
    expect(db.update).toHaveBeenCalledWith({ therapist_specialties: ["Grief", "Stress at work"], public_focus_areas: ["Grief", "Stress at work"] });
  });

  it("asks before leaving with unsaved words, and forgets them when discarded", async () => {
    open();
    fireEvent.click(await screen.findByRole("link", { name: /About you/ }));
    fireEvent.change(await screen.findByLabelText("Short bio"), { target: { value: "Changed" } });
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(await screen.findByRole("button", { name: /Discard and leave/ }));
    expect(await screen.findByRole("link", { name: /About you.*I work with grief/ })).toBeInTheDocument();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("switches new clients on and off where clients see it, and goes back when it fails", async () => {
    open();
    const toggle = await screen.findByRole("switch", { name: "Taking new clients" });
    fireEvent.click(toggle);
    expect(db.update).toHaveBeenCalledWith({ therapist_available: false, public_accepting_clients: false });
    await waitFor(() => expect(toggle).not.toBeChecked());
    db.error = { message: "no" };
    fireEvent.click(toggle);
    await waitFor(() => expect(db.update).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(toggle).not.toBeChecked());
  });
});
