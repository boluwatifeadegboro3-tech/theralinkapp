import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@/test/test-utils";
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
vi.mock("@/hooks/usePageMeta", () => ({ usePageMeta: vi.fn() }));
vi.mock("@/lib/memory", () => ({ rememberFromText: vi.fn() }));
vi.mock("@/lib/intelligence", () => ({ triggerIntelligenceUpdate: vi.fn() }));
vi.mock('@/components/transitions/SoftTransition', () => ({ SoftTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('framer-motion', async (importOriginal) => {
  const actual = await importOriginal<typeof import('framer-motion')>();
  return { ...actual, AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</> };
});

import Panicky from "@/pages/moments/Panicky";
import Anxious from "@/pages/moments/Anxious";
import SelfDoubt from "@/pages/moments/SelfDoubt";
import RacingHeart from "@/pages/moments/RacingHeart";

describe("Moments flows smoke test (mocked backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(insertedPayloads).forEach((k) => delete insertedPayloads[k]);
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "e2e@example.com" },
      loading: false,
    });
  });

  it("Panicky (previously saved nothing at all) now writes a check_ins Moment row", async () => {
    vi.useFakeTimers();
    vi.stubGlobal('IntersectionObserver', undefined);
    render(<Panicky />, { initialEntries: ["/moments/panicky"] });
    await act(async () => { vi.advanceTimersByTime(20000); });
    expect(screen.getByRole('heading', { name: 'Notice your feet and the chair' })).toBeInTheDocument();
    await act(async () => { vi.advanceTimersByTime(20000); });
    expect(screen.getByRole('heading', { name: 'Breathe out longer than you breathe in' })).toBeInTheDocument();
    await act(async () => { vi.advanceTimersByTime(40000); });
    vi.useRealTimers();
    vi.unstubAllGlobals();

    fireEvent.click(await screen.findByRole("button", { name: "better" }));

    await waitFor(() => expect(insertedPayloads.check_ins).toHaveLength(1));
    const row = insertedPayloads.check_ins[0] as Record<string, unknown>;
    expect(row).toMatchObject({
      entry_type: "moment",
      mode: "moment",
      moment_type: "panicky",
      helped_response: "better",
    });
    // Panicky's own screen never persists anything -- the only other write
    // is MomentReflection's existing generic mood_after tracking row, the
    // same for every one of the 13 flows, not something Panicky itself adds.
    expect(insertedPayloads.user_tool_entries).toHaveLength(1);
    expect(insertedPayloads.user_tool_entries[0]).toMatchObject({ tool_type: "moment_panicky" });
    expect(insertedPayloads.captured_moments).toBeUndefined();
  });

  it("Anxious keeps its own user_tool_entries write AND gets a check_ins Moment row carrying what was written", async () => {
    render(<Anxious />, { initialEntries: ["/moments/anxious"] });

    const textarea = await screen.findByPlaceholderText("I'm anxious about…");
    fireEvent.change(textarea, { target: { value: "the exam tomorrow" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.click(await screen.findByRole("button", { name: "It's happening right now" }));
    fireEvent.click(await screen.findByRole("button", { name: "that's enough" }));
    // Writing-based Moments now settle the body with three breaths first.
    fireEvent.click(await screen.findByRole("button", { name: "Skip breathing" }));

    fireEvent.click(await screen.findByRole("button", { name: "worse" }));

    await waitFor(() => expect(insertedPayloads.check_ins).toHaveLength(1));

    // The old write path is untouched, alongside MomentReflection's own
    // generic mood_after tracking row (shared by all 13 flows).
    expect(insertedPayloads.user_tool_entries).toHaveLength(2);
    const ownWrite = insertedPayloads.user_tool_entries.find(
      (p: any) => p.tool_type === "anxious_write",
    );
    expect(ownWrite).toMatchObject({ entry_data: { thought: "the exam tomorrow" } });

    // The new dual-write carries the same text through as free_text.
    const row = insertedPayloads.check_ins[0] as Record<string, unknown>;
    expect(row).toMatchObject({
      entry_type: "moment",
      mode: "moment",
      moment_type: "anxious",
      free_text: "the exam tomorrow",
      helped_response: "worse",
    });
  });

  it("Self-doubt saves what was written and records how it felt afterwards", async () => {
    render(<SelfDoubt />, { initialEntries: ["/moments/self-doubt"] });

    fireEvent.change(await screen.findByPlaceholderText("I'm not good enough to…"), { target: { value: "I'll fail the interview" } });
    fireEvent.click(screen.getByRole("button", { name: "Done, next" }));
    await screen.findByRole("heading", { name: "Is this a fact or a feeling?" });
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    fireEvent.change(await screen.findByPlaceholderText("I'd tell them…"), { target: { value: "You prepared well" } });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Done, next" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Done, next" }));
    await screen.findByRole("heading", { name: "One thing you've done that counts" });
    await waitFor(() => expect(screen.getAllByRole("button", { name: "Skip this step" })).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Skip this step" }));

    fireEvent.click(await screen.findByRole("button", { name: "better" }));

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
});
