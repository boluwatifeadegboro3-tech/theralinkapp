import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import { within } from "@testing-library/react";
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
      if (table === "tracks") {
        return { select: () => ({ order: () => Promise.resolve(tracksFail.now ? { data: null, error: { message: "offline" } } : { data: [
          { id: "t-grief", name: "Grief comes in waves, not stages" },
          { id: "t-sleep", name: "Sleep that comes more easily" },
          { id: "t-safe", name: "When home doesn't feel safe" },
        ], error: null }) }) };
      }
      // anything else queried on this page
      return { select: () => ({ order: () => Promise.resolve({ data: [], error: null }) }) };
    },
  },
}));

const tracksFail = vi.hoisted(() => ({ now: false }));
const focus = vi.hoisted(() => ({ ids: [] as string[] }));
vi.mock("@/hooks/useFocusAreas", () => ({ useFocusAreas: () => ({ suggestIds: focus.ids, loading: false }) }));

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

  it("shows all topics as six groups, each opening only its own topics", async () => {
    const groups = render(<Library />, { initialEntries: ["/library?topics=all"] });
    const list = await screen.findByRole("list", { name: "What are you going through?" });
    expect(list.querySelectorAll("a")).toHaveLength(6);
    expect(screen.getByRole("link", { name: /^Feelings/ })).toHaveAttribute("href", "/library?topics=feelings");
    // One topic in the group: straight to it, no page holding a single tile.
    expect(screen.getByRole("link", { name: /^Getting help/ })).toHaveAttribute("href", "/library?area=professional-help");
    expect(await axe(mainOf(groups.container))).toHaveNoViolations();
    groups.unmount();

    const { container } = render(<Library />, { initialEntries: ["/library?topics=feelings"] });
    const topics = await screen.findByRole("list", { name: "Feelings" });
    expect(topics.querySelectorAll("a")).toHaveLength(8);
    expect(screen.getByRole("link", { name: "Low mood" })).toHaveAttribute("href", "/library?area=low-mood");
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("opens on two reads and the topics matching someone's focus, and search replaces both", async () => {
    focus.ids = ["burnt_out", "sleep_stopped_working"];
    const { container } = render(<Library />);
    const topics = await screen.findByRole("list", { name: "For your focus" });
    expect(topics.querySelectorAll("a")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Burnout" })).toHaveAttribute("href", "/library?area=burnout-recovery");
    expect(screen.getByRole("list", { name: /Start here reads|Reads picked for you/ }).querySelectorAll("a")).toHaveLength(2);
    expect(await axe(mainOf(container))).toHaveNoViolations();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "sleep" } });
    expect(screen.queryByRole("list", { name: "For your focus" })).not.toBeInTheDocument();
    focus.ids = [];
  });

  it("opens a topic on two steps, each leading to its own page", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?area=sleep-rest"] });
    expect(await screen.findByRole("heading", { level: 1, name: "Sleep and rest" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Understand it/ })).toHaveAttribute("href", "/library?area=sleep-rest&part=reads");
    expect(screen.queryByRole("link", { name: /Work on it/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Practise a skill/ })).toHaveAttribute("href", "/library?area=sleep-rest&part=exercises");
    // Courses are not offered on topic pages: reading lives under Understand it only.
    expect(screen.queryAllByRole("link").some((a) => a.getAttribute("href")?.startsWith("/tracks"))).toBe(false);
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("lists a topic's exercises, which come back to that list", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?area=sleep-rest&part=exercises"] });
    expect(await screen.findByRole("heading", { level: 1, name: "Practise a skill" })).toBeInTheDocument();
    const diary = screen.getByRole("link", { name: /Sleep diary/i });
    expect(new URL(diary.getAttribute("href")!, "https://x.test").searchParams.get("returnTo")).toBe("/library?area=sleep-rest&part=exercises");
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("puts urgent human help first on the serious topic", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?area=professional-help"] });
    const links = Array.from((await screen.findByRole("link", { name: /Get urgent human support/ })).closest("main")!.querySelectorAll("a"));
    expect(links[0]).toHaveAttribute("href", "/get-help");
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("offers a few courses first, the ones for someone's own topics before the rest", async () => {
    focus.ids = ["grieving_someone"];
    const { container } = render(<Library />, { initialEntries: ["/library?section=programmes"] });
    expect(await screen.findByRole("link", { name: "Sleep that comes more easily" })).toHaveAttribute("href", "/tracks?trackId=t-sleep");
    const tiles = within(screen.getByRole("list", { name: "Courses" })).getAllByRole("link").map((a) => a.textContent);
    expect(tiles[0]).toBe("Grief comes in waves, not stages");
    expect(tiles).not.toContain("When home doesn't feel safe");
    expect(screen.getByRole("link", { name: "All courses" })).toHaveAttribute("href", "/library?section=programmes&group=all");
    expect(await axe(mainOf(container))).toHaveNoViolations();
    focus.ids = [];
  });

  it("sorts all courses into the Library's groups, with urgent help first where it may be needed", async () => {
    const { container, unmount } = render(<Library />, { initialEntries: ["/library?section=programmes&group=all"] });
    expect(await screen.findByRole("link", { name: /^Body and mind/ })).toHaveAttribute("href", "/library?section=programmes&group=body");
    // A group with no course in it is left out.
    expect(screen.queryByRole("link", { name: /^People/ })).not.toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    unmount();
    const help = render(<Library />, { initialEntries: ["/library?section=programmes&group=help"] });
    await screen.findByRole("link", { name: "When home doesn't feel safe" });
    expect(within(mainOf(help.container)).getAllByRole("link")[0]).toHaveAttribute("href", "/get-help");
  });

  it("says when courses could not be read, and tries again", async () => {
    tracksFail.now = true;
    render(<Library />, { initialEntries: ["/library?section=programmes"] });
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    tracksFail.now = false;
    fireEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByRole("link", { name: "Sleep that comes more easily" })).toBeInTheDocument();
  });

  it("shows bookmarked guides and opens only their themed collection", async () => {
    render(<Library />, { initialEntries: ["/library?area=sleep-rest&all=1"] });
    expect((await screen.findAllByText("How to sleep better: what really works")).length).toBeGreaterThan(0);
    expect(await screen.findByLabelText("Saved")).toBeInTheDocument();
    // Not in the sleep category and not seeded as recently-viewed, so it
    // should disappear from the (now filtered) catalog grid entirely.
    expect(screen.queryByText(/Self-compassion, not self-criticism/)).not.toBeInTheDocument();
  });

  it("shows a topic's whole list under headings when asked, with the keyboard on the first new read", async () => {
    const { container } = render(<Library />, { initialEntries: ['/library?area=attention-neurodivergence&all=1'] });
    await screen.findByRole('heading', { level: 1, name: 'Understand it' });
    expect(screen.queryByRole('heading', { name: 'Key topics' })).not.toBeInTheDocument();
    const before = screen.getAllByRole('listitem').length;
    fireEvent.click(screen.getByRole('button', { name: /^See all/ }));
    expect(await screen.findByRole('heading', { name: 'Key topics' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Executive dysfunction and task paralysis/i })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(before);
    expect((document.activeElement as HTMLElement).tagName).toBe('A');
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it('puts a topic read\'s step for today inside "Try this now", above the exercises', async () => {
    render(<Library />, { initialEntries: ["/library?guide=wellbeing-thought-patterns-analysis-paralysis-and-second-guessing"] });
    const step = await screen.findByRole("heading", { name: "A small step for today" });
    const tryNow = screen.getByRole("heading", { name: "Try this now" }).closest("section") as HTMLElement;
    expect(tryNow).toContainElement(step);
    expect(tryNow).toHaveTextContent(/Decide one small thing today within one minute/);
    // Once only: it is no longer also a part of the article above.
    expect(screen.getAllByRole("heading", { name: "A small step for today" })).toHaveLength(1);
    expect(screen.getAllByText(/Decide one small thing today within one minute/)).toHaveLength(1);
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

  it("shows Picked for you once there are focus areas", async () => {
    focus.ids = ["sleep_stopped_working"];
    const { container } = render(<Library />);
    expect(await screen.findByRole("heading", { name: "Picked for you" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Reads picked for you" })).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
    focus.ids = [];
  });
  it("shows the review date, open common questions and related reads without axe violations", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=how-to-stop-overthinking"] });
    expect(await screen.findByText("Common questions")).toBeInTheDocument();
    expect(screen.getByText("Related reads")).toBeInTheDocument();
    expect(screen.getByText("Last updated")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Are overthinkers just careful people\?/ }));
    expect(await screen.findByText(/Going round puts it off/)).toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  });

  it("ends a read on one exercise, with references folded away", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=anxiety-body"] });
    const tryNow = (await screen.findByRole("heading", { name: "Try this now" })).closest("section") as HTMLElement;
    const links = tryNow.querySelectorAll("a");
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toMatch(/^\/toolkit\?tool=.+&returnTo=%2Flibrary%2Fanxiety-body$/);
    expect(screen.queryByRole("button", { name: "Go back" })).not.toBeInTheDocument();
    const references = await screen.findByRole("button", { name: "References" });
    expect(references).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(references);
    expect(references).toHaveAttribute("aria-expanded", "true");
    expect(await axe(mainOf(container))).toHaveNoViolations();
  }, 30000);

  it("offers a person, not Thera, on a read about harm", async () => {
    const { container } = render(<Library />, { initialEntries: ["/library?guide=thoughts-of-harming-others"] });
    expect(await screen.findByRole("heading", { name: "If someone could be hurt now" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get urgent human support" })).toHaveAttribute("href", "/get-help");
    expect(screen.getByRole("link", { name: "Find a therapist" })).toHaveAttribute("href", "/therapists");
    expect(screen.queryByText("Talk it through with Thera")).not.toBeInTheDocument();
    expect(await axe(mainOf(container))).toHaveNoViolations();
  }, 30000);
});
