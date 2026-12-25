import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";

// Library: themed collections, per-guide bookmarking, and a recently-viewed
// strip, all backed by user_library_guide_state (guide content itself
// stays in the static LIBRARY_GUIDES config -- see that table's migration
// comment for why). Covers both the catalog view and the guide detail
// view, since the bookmark toggle and its bookmarked/not states are where
// violations hide.
const mockUser = vi.hoisted(() => ({ id: "test-user" }));
const mockProfile = vi.hoisted(() => ({ value: null as null | { onboarding_goals: string[] } }));
vi.mock("@/lib/auth", () => ({ useAuth: () => ({ user: mockUser, profile: mockProfile.value, loading: false }) }));

const upsertMock = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) => {
      if (table === "user_library_guide_state") {
        return {
          select: () => ({
            eq: () =>
              Promise.resolve({
                data: [
                  { guide_id: "sleep", bookmarked: true, last_viewed_at: "2026-01-02T00:00:00Z" },
                  { guide_id: "burnout-rest", bookmarked: false, last_viewed_at: "2026-01-01T00:00:00Z" },
                ],
                error: null,
              }),
          }),
          upsert: upsertMock,
        };
      }
      // tracks (and anything else queried on this page)
      return { select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) };
    },
  },
}));

import Library from "../Library";

// DesktopShell renders both its own and the mobile nav at once in jsdom
// (no real media query to hide either), which trips an unrelated
// pre-existing landmark-uniqueness violation in the shared shell. Scoping
// to the <main> this page itself renders keeps the check on Library's own
// markup instead of that shell issue.
const mainOf = (container: HTMLElement) => {
  const main = container.querySelector('main');
  if (!main) throw new Error('Library main content missing');
  return main;
};

describe("Library accessibility", () => {
  it("has no axe violations on the catalog view with a bookmark already set", async () => {
    const { container } = render(<Library />);
    await screen.findByRole("heading", { name: /Start here|Picked for you/ });
    expect(screen.queryByText(/recently viewed/i)).not.toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("shows bookmarked guides and opens only their themed collection", async () => {
    render(<Library />);
    await screen.findByRole("heading", { name: /Start here|Picked for you/ });
    fireEvent.click(screen.getByRole("button", { name: /^Sleep$/i }));
    fireEvent.click(screen.getByRole("button", { name: /See everything in Sleep/i }));
    expect(screen.getAllByText("Sleep that comes more easily").length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Saved")).toBeInTheDocument();
    // Not in the sleep category and not seeded as recently-viewed, so it
    // should disappear from the (now filtered) catalog grid entirely.
    expect(screen.queryByText(/Self-compassion, not self-criticism/)).not.toBeInTheDocument();
  });

  it('has no accessibility violations with the four actual topic controls showing', async () => {
    const { container } = render(<Library />, { initialEntries: ['/library?area=attention-neurodivergence'] });
    await screen.findByRole('link', { name: /Executive dysfunction and task paralysis/i });
    fireEvent.click(screen.getByRole('button', { name: 'Key topics' }));
    expect(screen.getByRole('button', { name: 'Key topics' })).toHaveAttribute('aria-pressed', 'true');
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("has no axe violations on a guide's detail view, bookmarked and not", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=anxiety-body"] });
    await screen.findByText("Why anxiety lives in the body");
    expect(screen.getByRole("heading", { level: 1, name: "Why anxiety lives in the body" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "In short" })).toBeInTheDocument();
    expect(await screen.findByText("Try this now")).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    // The photo header (outside <main>) carries back, Listen and Save.
    const hero = screen.getByRole("heading", { level: 1 }).closest("div.relative") as HTMLElement;
    expect(await axe(hero)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(upsertMock).toHaveBeenCalled());
    await screen.findByRole("button", { name: /saved/i });
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("shows Picked for you with reasons once there is sign-up history", async () => {
    mockProfile.value = { onboarding_goals: ["sleep"] };
    const { container } = render(<Library />);
    expect(await screen.findByRole("heading", { name: "Picked for you" })).toBeInTheDocument();
    expect(screen.getAllByText("sleep").length).toBeGreaterThan(0);
    expect(screen.getByRole("list", { name: "Reads picked for you" })).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    mockProfile.value = null;
  });
  it("shows the review date, open common questions and related reads without axe violations", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=how-to-stop-overthinking"] });
    expect(await screen.findByText("Common questions")).toBeInTheDocument();
    expect(screen.getByText("Related reads")).toBeInTheDocument();
    expect(screen.getByText("Last reviewed")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Why do I overthink everything\?/ }));
    expect(await screen.findByText(/trying to feel safe or in control/)).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });
});
