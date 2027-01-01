import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@/test/test-utils";
import { axe } from "jest-axe";
import "@/i18n"; // real i18next init so t() resolves real copy, not raw keys

// Phase 7 (THERALINK_MASTER_ROADMAP.md): "a Vitest suite per Moments flow
// confirming the correct check_ins row shape." Drives two representative
// flows end to end through the real component tree (not just the isolated
// saveMomentCheckIn/saveToolEntry helpers already unit-tested elsewhere) and
// asserts on the actual insert payloads, the same pattern
// CheckInFlow.smoke.test.tsx already established.
//
// Panicky never persisted anything before Phase 2 -- this is the concrete
// proof that it now gets a check_ins row for the first time. Anxious
// already had its own user_tool_entries write -- this proves that old path
// is untouched *and* the new check_ins dual-write carries its free text
// through as theraRef -> free_text.
const { insertedPayloads, mockSupabase, mockUseAuth } = vi.hoisted(() => {
  const insertedPayloads: Record<string, unknown[]> = {};

  function makeQueryBuilder(table: string) {
    type Builder = Record<string, (...args: unknown[]) => unknown>;
    const chain = (fn?: (payload: unknown) => void) =>
      (...args: unknown[]) => { fn?.(args[0]); return builder; };
    const builder: Builder = {
      select: chain(),
      insert: chain((payload) => { (insertedPayloads[table] ??= []).push(payload); }),
      update: chain(),
      delete: chain(),
      upsert: chain(),
      eq: chain(),
      neq: chain(),
      gt: chain(),
      gte: chain(),
      lt: chain(),
      lte: chain(),
      not: chain(),
      order: chain(),
      limit: chain(),
      in: chain(),
      contains: chain(),
      single: vi.fn(() => Promise.resolve({ data: null, error: null })),
      maybeSingle: vi.fn(() => Promise.resolve({ data: null, error: null })),
      then: ((resolve: (value: { data: unknown[]; error: null }) => unknown, reject?: (reason?: unknown) => unknown) =>
        Promise.resolve({ data: [] as unknown[], error: null }).then(resolve, reject)) as Builder['then'],
    };
    return builder;
  }

  const mockSupabase = {
    auth: {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
    from: vi.fn((table: string) => makeQueryBuilder(table)),
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    functions: { invoke: vi.fn().mockResolvedValue({ data: null, error: null }) },
  };

  const mockUseAuth = vi.fn();
  return { insertedPayloads, mockSupabase, mockUseAuth };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: mockSupabase }));
vi.mock("@/lib/auth", () => ({ useAuth: () => mockUseAuth() }));
const linked = vi.hoisted(() => ({ hasTherapist: false }));
vi.mock("@/hooks/useLinkedTherapist", () => ({ useLinkedTherapist: () => ({ hasTherapist: linked.hasTherapist, loading: false, therapists: [] }) }));
vi.mock("@/hooks/usePageMeta", () => ({ usePageMeta: vi.fn() }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/lib/intelligence", () => ({ triggerIntelligenceUpdate: vi.fn() }));
vi.mock('@/components/transitions/SoftTransition', () => ({ SoftTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('framer-motion', async (importOriginal) => {
  const actual = await importOriginal<typeof import('framer-motion')>();
  return { ...actual, AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</> };
});

import Panicky from "@/pages/moments/Panicky";
import Low from "@/pages/moments/Low";
import Numb from "@/pages/moments/Numb";
import { TearfulMoment } from "@/pages/moments/extraMoments";
import Anxious from "@/pages/moments/Anxious";
import SelfDoubt from "@/pages/moments/SelfDoubt";
import RacingHeart from "@/pages/moments/RacingHeart";

async function skipThrough(headings: string[]) {
  for (const heading of headings) {
    await screen.findByRole("heading", { name: heading });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Skip this step" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Skip this step" }));
  }
}

describe("Moments flows smoke test (mocked backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    linked.hasTherapist = false;
    mockSupabase.rpc.mockResolvedValue({ data: null, error: null });
    sessionStorage.clear();
    localStorage.clear();
    Object.keys(insertedPayloads).forEach((k) => delete insertedPayloads[k]);
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "e2e@example.com" },
      loading: false,
    });
  });

  it("Panicky (previously saved nothing at all) now writes a check_ins Moment row", async () => {
    render(<Panicky />, { initialEntries: ["/moments/panicky"] });
    // Asks first whether this has happened before. Someone who knows the
    // feeling lets it rise and fall; no breathing unless they can't get air.
    fireEvent.click(await screen.findByRole("button", { name: "Yes, it feels like the other times" }));
    expect(screen.queryByText("Pick any that fit.")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await skipThrough(["Name it", "Let it be there", "Stay, if the place is safe"]);
    fireEvent.click(await screen.findByRole("button", { name: "My heart is pounding" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await skipThrough(["Let it beat", "Go back to what you were doing"]);
    expect(screen.queryByText(/Big breaths/i)).not.toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Open the panic record" })).toHaveAttribute("href", "/tools?tool=panic-record");
    expect(screen.queryByText(/speak to a doctor today/)).not.toBeInTheDocument();

    fireEvent.click(await screen.findByRole("button", { name: /^Better/ }));

    await waitFor(() => expect(insertedPayloads.check_ins).toHaveLength(1));
    const row = insertedPayloads.check_ins[0] as Record<string, unknown>;
    expect(row).toMatchObject({
      entry_type: "moment",
      mode: "moment",
      moment_type: "panicky",
      helped_response: "better",
    });
    // Tapped answers alone are not kept as an entry -- the only other write
    // is MomentReflection's existing generic mood_after tracking row, the
    // same for every one of the 13 flows, not something Panicky itself adds.
    expect(insertedPayloads.user_tool_entries).toHaveLength(1);
    expect(insertedPayloads.user_tool_entries[0]).toMatchObject({ tool_type: "moment_panicky" });
    expect(insertedPayloads.captured_moments).toBeUndefined();
  });

  it.each(["No, this is the first time", "It feels different this time", null])("Panicky sends someone to a doctor, with no exercise, after %s", async (answer) => {
    render(<Panicky />, { initialEntries: ["/moments/panicky"] });
    await screen.findByRole("heading", { name: "Have you felt this before?" });
    if (answer) {
      fireEvent.click(screen.getByRole("button", { name: answer }));
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    } else {
      fireEvent.click(screen.getByRole("button", { name: "Skip this step" }));
    }
    await screen.findByRole("heading", { name: "Get checked" });
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Have you felt this before?" })).not.toBeInTheDocument());
    // The emergency line stays beside the step, not only on the first screen.
    expect(screen.getByRole("link", { name: "Get urgent help" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Finish this Moment" }));
    expect(await screen.findByText("Please speak to a doctor today, even if it has passed.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Open the panic record" })).not.toBeInTheDocument();
  });

  it("Feeling low sends someone who doesn't want to be here to a person, with no other step", async () => {
    render(<Low />, { initialEntries: ["/moments/low"] });
    fireEvent.click(await screen.findByRole("button", { name: "I don't want to be here" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "You need a person, not an exercise" });
    await waitFor(() => expect(screen.queryByRole("heading", { name: "How is it right now?" })).not.toBeInTheDocument());
    expect(screen.getAllByRole("link", { name: "Get help now" })[0]).toHaveAttribute("href", "/get-help");
    expect(screen.queryByRole("button", { name: "Skip this step" })).not.toBeInTheDocument();
    // A wrong tap can be put right.
    const backs = screen.getAllByRole("button", { name: "Back" });
    fireEvent.click(backs[backs.length - 1]);
    await screen.findByRole("heading", { name: "How is it right now?" });
  });

  const notSafe = async () => {
    fireEvent.click(await screen.findByRole("button", { name: "I don't want to be here" }));
  };
  const carryOn = () => fireEvent.click(screen.getByRole("button", { name: "Continue" }));

  it("says the therapist is told before going on, and again only once the server has done it", async () => {
    linked.hasTherapist = true;
    mockSupabase.rpc.mockResolvedValue({ data: true, error: null });
    const { container } = render(<Low />, { initialEntries: ["/moments/low"] });
    await screen.findByRole("button", { name: "I can hardly do anything" });
    expect(screen.queryByText(/your therapist/i)).not.toBeInTheDocument();
    await notSafe();
    expect(await screen.findByText(/If you carry on, your therapist will get a short note/)).toBeInTheDocument();
    expect(mockSupabase.rpc).not.toHaveBeenCalledWith("tell_therapist_not_safe");
    expect(await axe(container)).toHaveNoViolations();
    carryOn();
    expect(await screen.findByText(/^Your therapist will get a short note/)).toBeInTheDocument();
    expect(mockSupabase.rpc).toHaveBeenCalledWith("tell_therapist_not_safe");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("never claims a therapist was told when there is none", async () => {
    mockSupabase.rpc.mockResolvedValue({ data: false, error: null } as never);
    render(<Low />, { initialEntries: ["/moments/low"] });
    await notSafe();
    carryOn();
    await waitFor(() => expect(mockSupabase.rpc).toHaveBeenCalledWith("tell_therapist_not_safe"));
    expect(screen.queryByText(/your therapist/i)).not.toBeInTheDocument();
  });

  it("says so when the therapist could not be told", async () => {
    mockSupabase.rpc.mockResolvedValue({ data: null, error: { message: "offline" } } as never);
    render(<Low />, { initialEntries: ["/moments/low"] });
    await notSafe();
    carryOn();
    expect(await screen.findByText("Your therapist could not be told. Please use Get help now.")).toBeInTheDocument();
  });

  it("Feeling low offers the basics, and a doctor when it has lasted", async () => {
    render(<Low />, { initialEntries: ["/moments/low"] });
    fireEvent.click(await screen.findByRole("button", { name: "I can hardly do anything" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await skipThrough(["What kind of low is it?", "Only the basics", "Pick one small thing", "What comes next today?"]);
    fireEvent.click(await screen.findByRole("button", { name: "Not sure" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await skipThrough(["Tell a doctor or therapist"]);
    expect(await screen.findByText(/You don't have to feel better yet/)).toBeInTheDocument();
  });

  it("Feeling numb says first when it is an emergency, and asks before a medicine is stopped", async () => {
    render(<Numb />, { initialEntries: ["/moments/numb"] });
    expect(await screen.findByText(/suddenly gone numb or weak/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "After starting or changing a medicine" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await skipThrough(["Ask before you stop"]);
  });

  it("Feeling tearful mentions a doctor only when it happens most days", async () => {
    render(<TearfulMoment />, { initialEntries: ["/moments/tearful"] });
    await skipThrough(["Give permission", "Ride the wave", "Comfort your body", "Name it"]);
    fireEvent.click(await screen.findByRole("button", { name: "Yes" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Tell a doctor or therapist" });
  });

  it.each([
    ["It's a real problem now", ["One thing you can do", "Do something with your hands"]],
    ["It's a “what if”", ["If it did happen", "Give it a time", "Do something with your hands"]],
  ])("Worry gives the right steps after '%s'", async (answer, headings) => {
    render(<Anxious />, { initialEntries: ["/moments/anxious"] });
    await skipThrough(["What are you worried will happen?"]);
    fireEvent.click(await screen.findByRole("button", { name: answer }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await skipThrough(headings);
    expect(await screen.findByText(/a doctor or therapist can help/)).toBeInTheDocument();
  });

  it("Anxious keeps its own user_tool_entries write AND gets a check_ins Moment row carrying what was written", async () => {
    render(<Anxious />, { initialEntries: ["/moments/anxious"] });

    fireEvent.change(await screen.findByPlaceholderText("I am worried that…"), { target: { value: "the exam tomorrow" } });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Done, next" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Done, next" }));
    fireEvent.click(await screen.findByRole("button", { name: "A bit of both" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    for (const heading of ["Pull them apart", "Give it a time", "Do something with your hands"]) {
      await screen.findByRole("heading", { name: heading });
      await waitFor(() => expect(screen.getAllByRole("button", { name: "Skip this step" })).toHaveLength(1));
      fireEvent.click(screen.getByRole("button", { name: "Skip this step" }));
    }

    fireEvent.click(await screen.findByRole("button", { name: /^Worse/ }));

    await waitFor(() => expect(insertedPayloads.check_ins).toHaveLength(1));

    // The old write path is untouched, alongside MomentReflection's own
    // generic mood_after tracking row (shared by all 13 flows).
    expect(insertedPayloads.user_tool_entries).toHaveLength(2);
    const ownWrite = insertedPayloads.user_tool_entries.find(
      (p: any) => p.tool_type === "anxious_write",
    );
    expect(ownWrite).toMatchObject({ entry_data: { worry: "the exam tomorrow" } });

    // The new dual-write carries the same text through as free_text.
    const row = insertedPayloads.check_ins[0] as Record<string, unknown>;
    expect(row).toMatchObject({
      entry_type: "moment",
      mode: "moment",
      moment_type: "anxious",
      helped_response: "worse",
    });
    expect(String(row.free_text)).toContain("the exam tomorrow");
  });

  it("Self-doubt saves what was written and records how it felt afterwards", async () => {
    render(<SelfDoubt />, { initialEntries: ["/moments/self-doubt"] });

    fireEvent.change(await screen.findByPlaceholderText("I'm not good enough to…"), { target: { value: "I'll fail the interview" } });
    fireEvent.click(screen.getByRole("button", { name: "Done, next" }));
    fireEvent.click(await screen.findByRole("button", { name: "Whether I can do something" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByRole("heading", { name: "Is this a fact or a feeling?" });
    fireEvent.click(screen.getByRole("button", { name: "Okay" }));
    await screen.findByRole("heading", { name: "One thing you've done that counts" });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Skip this step" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Skip this step" }));
    fireEvent.change(await screen.findByPlaceholderText("I'd tell them…"), { target: { value: "You prepared well" } });
    fireEvent.click(screen.getByRole("button", { name: "Finish this Moment" }));

    fireEvent.click(await screen.findByRole("button", { name: /^Better/ }));

    await waitFor(() => expect(insertedPayloads.check_ins).toHaveLength(1));
    expect(insertedPayloads.check_ins[0]).toMatchObject({ moment_type: "self_doubt", helped_response: "better" });
    const own = insertedPayloads.user_tool_entries.find((p: any) => p.tool_type === "self_doubt_reframe");
    expect(own).toMatchObject({ entry_data: { doubt: "I'll fail the interview", kinder_view: "You prepared well" } });
  });

  it("Heart racing always shows the urgent-help link before any step", async () => {
    render(<RacingHeart />, { initialEntries: ["/moments/racing-heart"] });
    const link = await screen.findByRole("link", { name: "Get urgent help" });
    expect(link.getAttribute("href")).toBe("/get-help");
  });

  it.each(["It came out of nowhere", "I am not sure"])("Heart racing says when to get help, in the same words as the top of the page, after '%s'", async (answer) => {
    render(<RacingHeart />, { initialEntries: ["/moments/racing-heart"] });
    fireEvent.click(await screen.findByText(answer));
    fireEvent.click(screen.getByRole("button", { name: /^(Next|Continue|Done)$/ }));
    expect(await screen.findByText("Know when to get checked")).toBeInTheDocument();
    expect(screen.getByText(/chest pain or pressure, can't catch your breath, or feel faint, call emergency services now\. Call a doctor today/)).toBeInTheDocument();
    expect(screen.queryByText(/Get medical help today/)).toBeNull();
  });
});
