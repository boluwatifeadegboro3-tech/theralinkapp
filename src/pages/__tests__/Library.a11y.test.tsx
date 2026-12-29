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
      if (table === "user_daily_plans" || table === "user_daily_plan_days") {
        return { select: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }) };
      }
      if (table === "tracks") {
        return { select: () => ({ order: () => Promise.resolve({ data: [{ id: "t-sleep", name: "Sleep that comes more easily", description: "Rest again, step by step." }], error: null }) }) };
      }
      // anything else queried on this page
      return { select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) };
    },
  },
}));

const focus = vi.hoisted(() => ({ ids: [] as string[] }));
vi.mock("@/hooks/useFocusAreas", () => ({ useFocusAreas: () => ({ ids: focus.ids, loading: false }) }));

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

  it("opens a topic as its own page from the home topics", async () => {
    render(<Library />);
    await screen.findByRole("heading", { name: "What are you going through?" });
    expect(screen.getByRole("link", { name: "Sleep" })).toHaveAttribute("href", "/library?area=sleep-rest");
    expect(screen.getByRole("link", { name: "All topics" })).toHaveAttribute("href", "/library?topics=all");
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
  });

  it("opens on two reads and the topics matching someone's focus, and search replaces both", async () => {
    focus.ids = ["burnt_out", "sleep_stopped_working"];
    const { container } = render(<Library />);
    const topics = await screen.findByRole("list", { name: "For your focus" });
    expect(topics.querySelectorAll("a")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Burnout" })).toHaveAttribute("href", "/library?area=burnout-recovery");
    expect(screen.getByRole("list", { name: /Start here reads|Reads picked for you/ }).querySelectorAll("a")).toHaveLength(2);
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "sleep" } });
    expect(screen.queryByRole("list", { name: "For your focus" })).not.toBeInTheDocument();
    focus.ids = [];
  });

  it("has no axe violations on a topic page with reads, the daily plan and exercises showing", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?area=sleep-rest"] });
    expect(await screen.findByRole("heading", { name: "Understand it" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Work on it" })).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Set up my plan/ })).toHaveAttribute("href", "/plan/sleep-rest");
    // Courses are not offered on topic pages: reading lives under Understand it only.
    expect(screen.queryAllByRole("link").some((a) => a.getAttribute("href")?.startsWith("/tracks"))).toBe(false);
    expect(screen.getByRole("heading", { name: "Practise a skill" })).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("has no axe violations on the courses page", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?courses=all"] });
    await waitFor(() => expect(screen.getAllByRole("link", { name: /Sleep that comes more easily/ }).some((a) => a.getAttribute("href") === "/tracks?trackId=t-sleep")).toBe(true));
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("shows bookmarked guides and opens only their themed collection", async () => {
    render(<Library />, { initialEntries: ["/library?area=sleep-rest&all=1"] });
    expect((await screen.findAllByText("Sleep that comes more easily")).length).toBeGreaterThan(0);
    expect(await screen.findByLabelText("Saved")).toBeInTheDocument();
    // Not in the sleep category and not seeded as recently-viewed, so it
    // should disappear from the (now filtered) catalog grid entirely.
    expect(screen.queryByText(/Self-compassion, not self-criticism/)).not.toBeInTheDocument();
  });

  it('has no accessibility violations with the four actual topic controls showing', async () => {
    const { container } = render(<Library />, { initialEntries: ['/library?area=attention-neurodivergence&all=1'] });
    await screen.findByRole('link', { name: /Executive dysfunction and task paralysis/i });
    fireEvent.click(screen.getByRole('button', { name: 'Key topics' }));
    expect(screen.getByRole('button', { name: 'Key topics' })).toHaveAttribute('aria-pressed', 'true');
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it('puts a topic read\'s step for today inside "Try this now", above the exercises', async () => {
    render(<Library />, { initialEntries: ["/library?guide=wellbeing-anxiety-fear-worry-and-uncertainty"] });
    const step = await screen.findByRole("heading", { name: "A small step for today" });
    const tryNow = screen.getByRole("heading", { name: "Try this now" }).closest("section") as HTMLElement;
    expect(tryNow).toContainElement(step);
    expect(tryNow).toHaveTextContent(/Take the worry that is loudest/);
    // Once only: it is no longer also a part of the article above.
    expect(screen.getAllByRole("heading", { name: "A small step for today" })).toHaveLength(1);
    expect(screen.getAllByText(/Take the worry that is loudest/)).toHaveLength(1);
  });

  it("has no axe violations on a guide's detail view, bookmarked and not", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=anxiety-body"] });
    await screen.findByText("Why anxiety lives in the body");
    expect(screen.getByRole("heading", { level: 1, name: "Why anxiety lives in the body" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "In short" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "Try this now" })).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    // The photo header (outside <main>) carries back, Listen and Save.
    const hero = screen.getByRole("heading", { level: 1 }).closest("div.relative") as HTMLElement;
    expect(await axe(hero)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(upsertMock).toHaveBeenCalled());
    await screen.findByRole("button", { name: /saved/i });
    expect(await axe(mainOf(container))).toHaveNoViolations();
    // Three axe passes over a long article: allow for a busy test machine.
  }, 30000);

  it("shows Picked for you once there is sign-up history", async () => {
    mockProfile.value = { onboarding_goals: ["sleep"] };
    const { container } = render(<Library />);
    expect(await screen.findByRole("heading", { name: "Picked for you" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Reads picked for you" })).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    mockProfile.value = null;
  });
  it("shows the review date, open common questions and related reads without axe violations", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=how-to-stop-overthinking"] });
    expect(await screen.findByText("Common questions")).toBeInTheDocument();
    expect(screen.getByText("Related reads")).toBeInTheDocument();
    expect(screen.getByText("Last updated")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Why do I overthink everything\?/ }));
    expect(await screen.findByText(/trying to feel safe or in control/)).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("offers a person, not Thera, on a read about harm", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=thoughts-of-harming-others"] });
    expect(await screen.findByRole("heading", { name: "If someone could be hurt now" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get urgent human support" })).toHaveAttribute("href", "/get-help");
    expect(screen.getByRole("link", { name: "Find a therapist" })).toHaveAttribute("href", "/therapists");
    expect(screen.queryByText("Talk it through with Thera")).not.toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  }, 30000);
});
