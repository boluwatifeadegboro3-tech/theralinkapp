import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@/test/test-utils";
import "@/i18n"; // real i18next init (eagerly-bundled English) so t() resolves real copy, not raw keys

// ---- Supabase mock: a per-table query builder that captures every insert
// payload, so this test can assert on the ACTUAL data sent (not just that
// "something" was called), and specifically re-verify the mood_int/stress_int
// NOT NULL bugfix under real component logic rather than static reading.
// vi.mock factories are hoisted above all top-level statements, so anything
// they reference must itself be created inside vi.hoisted().
const { insertedPayloads, updatedPayloads, mockSupabase, mockUseAuth } = vi.hoisted(() => {
  const insertedPayloads: Record<string, unknown[]> = {};
  const updatedPayloads: Record<string, unknown[]> = {};

  function makeQueryBuilder(table: string) {
    type Builder = Record<string, (...args: unknown[]) => unknown>;
    const chain = (fn?: (payload: unknown) => void) =>
      (...args: unknown[]) => { fn?.(args[0]); return builder; };
    const builder: Builder = {
      select: chain(),
      insert: chain((payload) => { (insertedPayloads[table] ??= []).push(payload); }),
      update: chain((payload) => { (updatedPayloads[table] ??= []).push(payload); }),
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
      // .single()/.maybeSingle() after an insert/update to check_ins returns a
      // fake row id so the flow proceeds to the result screen, exactly like a
      // real successful save would.
      single: vi.fn(() =>
        Promise.resolve(
          table === "check_ins" ? { data: { id: "fake-checkin-id" }, error: null } : { data: null, error: null },
        ),
      ),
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
    functions: {
      invoke: vi.fn((name: string) => {
        if (name === "reflect-on-checkin") {
          return Promise.resolve({ data: { reflection: "Mock reflection text." }, error: null });
        }
        // generate-checkin-question / personalize-checkin-next-steps: no-op,
        // exercising each function's own graceful fallback.
        return Promise.resolve({ data: null, error: null });
      }),
    },
  };

  const mockUseAuth = vi.fn();

  return { insertedPayloads, updatedPayloads, mockSupabase, mockUseAuth };
});

vi.mock("@/integrations/supabase/client", () => ({ supabase: mockSupabase }));
vi.mock("@/lib/auth", () => ({ useAuth: () => mockUseAuth() }));

vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/hooks/usePageMeta", () => ({ usePageMeta: vi.fn() }));
vi.mock("@/config/pageMeta", () => ({ PAGE_META: { checkIn: { title: "Check In", description: "" } } }));

import CheckInFlow from "@/pages/CheckInFlow";

describe("CheckInFlow smoke test (mocked backend)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(insertedPayloads).forEach((k) => delete insertedPayloads[k]);
    Object.keys(updatedPayloads).forEach((k) => delete updatedPayloads[k]);
    mockUseAuth.mockReturnValue({
      user: { id: "test-user-id", email: "e2e@example.com" },
      profile: { id: "test-user-id", life_experiences: [], onboarding_goals: [], custom_focus_areas: [] },
      loading: false,
    });
  });

  it("completes a full check-in and produces a valid save + recommendation", async () => {
    render(<CheckInFlow />, { initialEntries: ["/check-in"] });

    // --- Step 0: opening question ---
    const opening = await screen.findByPlaceholderText("Write as much or as little as you want.");
    fireEvent.change(opening, { target: { value: "Just a regular day, a bit tired." } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // --- Step 1: mood words (must pick at least one) ---
    await screen.findByText("Which word feels true right now?");
    fireEvent.click(screen.getByRole("button", { name: /tired/i }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // --- Step 5: vitals (avoid energy<=2, which triggers the adaptive
    // follow-up edge-function branch — out of scope for this smoke test) ---
    await screen.findByText("A couple of quick ones");
    const overallRow = screen.getByText("Overall, how are you doing today?").closest("div")!;
    fireEvent.click(within(overallRow).getByRole("button", { name: "Pretty good" }));
    const energyRow = screen.getByText("Energy right now").closest("div")!;
    fireEvent.click(within(energyRow).getByRole("button", { name: "High" }));
    const stressRow = screen.getByText("How stressed do you feel?").closest("div")!;
    fireEvent.click(within(stressRow).getByRole("button", { name: "Moderate" }));
    const sleepRow = screen.getByText("How did you sleep?").closest("div")!;
    fireEvent.click(within(sleepRow).getByRole("button", { name: "Well" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // --- Step 6: context (not distressed -> positive framing) ---
    await screen.findByText("What do you think helped you feel this way?");
    fireEvent.click(screen.getByRole("button", { name: "I'm not sure" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // --- Step 9: functioning impact (fallback picks 'household' + 'hobbies'
    // when nothing more specific matched) ---
    await screen.findByText("How much has this been getting in the way?");
    const rows = screen.getAllByText("A little");
    expect(rows.length).toBeGreaterThanOrEqual(2); // one PickRow per functioning area shown
    rows.forEach((el) => fireEvent.click(el.closest("button")!));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // --- Step 8: what would help (exercises the new wouldHelp signal) ---
    await screen.findByText("What would help you today?");
    fireEvent.click(screen.getByRole("button", { name: "Something to calm me down" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // --- Step 4: result screen ---
    await waitFor(() => expect(screen.getByText("Mock reflection text.")).toBeInTheDocument(), { timeout: 5000 });

    // 1. The actual bugfix this session shipped: mood_int/stress_int must
    // never be null in the real check_ins insert payload.
    expect(insertedPayloads.check_ins).toHaveLength(1);
    const payload = insertedPayloads.check_ins[0] as {
      mood_int: number; stress_int: number; needs_help_now: string[];
    };
    expect(payload.mood_int).not.toBeNull();
    expect(payload.stress_int).not.toBeNull();
    expect(typeof payload.mood_int).toBe("number");
    expect(typeof payload.stress_int).toBe("number");
    expect(payload.mood_int).toBeGreaterThanOrEqual(1);
    expect(payload.mood_int).toBeLessThanOrEqual(10);
    expect(payload.stress_int).toBeGreaterThanOrEqual(1);
    expect(payload.stress_int).toBeLessThanOrEqual(10);
    // needs_help_now should carry the canonical slug for "Something to calm me down".
    expect(payload.needs_help_now).toContain("calm_down");

    // 2. Recommendation engine used the new signals: deterministic plan for
    // this exact input (tired mood + moderate stress + shoulders/legs body
    // signal from analyzeCheckInText + "calm me down" preference).
    expect(screen.getByText("Here's what we noticed")).toBeInTheDocument();
    expect(screen.getByText("Two minutes of slow breathing")).toBeInTheDocument();
    expect(screen.getByText("A grounding moment")).toBeInTheDocument();
    expect(screen.getByText("Write what is heaviest")).toBeInTheDocument();
    // 3. Duration badges (this session's Phase 4) render on the cards.
    expect(screen.getAllByText("2 min").length).toBeGreaterThan(0);
    expect(screen.getByText("4 min")).toBeInTheDocument();

    // --- Pick the first recommended step: confirm it now records against
    // action_completions (this session's Phase 1 fix) alongside the
    // pre-existing user_tool_entries write. ---
    fireEvent.click(screen.getByText("Two minutes of slow breathing").closest("button")!);
    await waitFor(() => expect(insertedPayloads.action_completions).toHaveLength(1));
    const completion = insertedPayloads.action_completions[0] as { action_source: string; source_id: string };
    expect(completion.action_source).toBe("focus_recommendation");
    expect(completion.source_id).toBe("breathe_now");
    expect(insertedPayloads.user_tool_entries).toHaveLength(1);
  });
});
