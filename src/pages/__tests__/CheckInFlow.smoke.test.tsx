import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@/test/test-utils";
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

  it("completes a conversational check-in and produces a valid save + recommendation", async () => {
    render(<CheckInFlow />, { initialEntries: ["/check-in"] });

    // No saved focus in this fixture: begin with free writing.
    fireEvent.click(await screen.findByRole('button', { name: 'Write what is on my mind' }));

    // --- The conversation. The AI service is mocked as unavailable, so this
    // also proves the deterministic fallback questions keep the check-in
    // moving and still save. ---
    const box = await screen.findByPlaceholderText(/Say as much or as little/i);
    fireEvent.change(box, { target: { value: "Just a regular day, a bit tired." } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    const box2 = await screen.findByPlaceholderText(/Say as much or as little/i);
    fireEvent.change(box2, { target: { value: "Work has been heavy and my shoulders ache." } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    // Finish early rather than answering every fallback question.
    const finish = await screen.findByText("That's everything for now");
    fireEvent.click(finish);

    // --- What was heard: one feeling rating, then the optional extra detail ---
    await screen.findByRole("heading", { name: "Overall, how are you feeling?" });
    fireEvent.click(screen.getByRole("button", { name: "Good" }));
    fireEvent.click(screen.getByRole("button", { name: /Add more detail/ }));

    // --- More detail, one question per screen ---
    fireEvent.click(await screen.findByRole("button", { name: "Somewhat" }));
    fireEvent.click(await screen.findByRole("button", { name: "Good" }, { timeout: 3000 }));
    fireEvent.click(await screen.findByRole("button", { name: "Manageable" }, { timeout: 3000 }));
    fireEvent.click(await screen.findByRole("button", { name: "Well" }, { timeout: 3000 }));
    fireEvent.click(await screen.findByRole("button", { name: "High" }, { timeout: 3000 }));
    fireEvent.click(screen.getByRole("button", { name: "See what might help" }));

    // --- Result screen ---
    await waitFor(() => expect(screen.getByRole('button', { name: 'Talk to Thera about this' })).toBeInTheDocument(), { timeout: 5000 });

    // The check-in must actually save, with usable scores.
    expect(insertedPayloads.check_ins).toHaveLength(1);
    const payload = insertedPayloads.check_ins[0] as {
      mood_int: number; stress_int: number; additional_notes: { turns: unknown[] };
    };
    expect(typeof payload.mood_int).toBe("number");
    expect(typeof payload.stress_int).toBe("number");
    expect(payload.mood_int).toBeGreaterThanOrEqual(1);
    expect(payload.mood_int).toBeLessThanOrEqual(10);
    expect(payload.stress_int).toBeGreaterThanOrEqual(1);
    expect(payload.stress_int).toBeLessThanOrEqual(10);
    // Words on screen, exact ratings underneath.
    expect(insertedPayloads.check_ins[0]).toMatchObject({
      wellbeing_inputs: { emotional: 8, stress: 5, sleep: 8, functioning: 5, coping: 8 }, energy_level_int: 4,
    });
    // The conversation itself is stored so History can read it back.
    expect(payload.additional_notes.turns.length).toBeGreaterThanOrEqual(2);
  });

  it("offers a step, never \"doing okay\", to someone who says it is not good", async () => {
    localStorage.clear();
    render(<CheckInFlow />, { initialEntries: ["/check-in"] });
    fireEvent.click(await screen.findByRole('button', { name: 'Write what is on my mind' }));
    for (const words of ["Went to the shop.", "Then home."]) {
      fireEvent.change(await screen.findByPlaceholderText(/Say as much or as little/i), { target: { value: words } });
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    }
    fireEvent.click(await screen.findByText("That's everything for now"));
    fireEvent.click(await screen.findByRole("button", { name: "Not good" }));
    fireEvent.click(screen.getByRole("button", { name: "See what might help" }));
    expect(await screen.findByRole("heading", { name: "One small step for now" }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.queryByText(/doing okay today/)).toBeNull();
  });

  it("keeps what was written when the person leaves before finishing", async () => {
    localStorage.clear();
    const first = render(<CheckInFlow />, { initialEntries: ["/check-in"] });
    fireEvent.click(await screen.findByRole('button', { name: 'Write what is on my mind' }));
    const box = await screen.findByPlaceholderText(/Say as much or as little/i);
    fireEvent.change(box, { target: { value: "I froze in the meeting." } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    const box2 = await screen.findByPlaceholderText(/Say as much or as little/i);
    fireEvent.change(box2, { target: { value: "Half a thou" } });
    first.unmount();

    render(<CheckInFlow />, { initialEntries: ["/check-in"] });
    fireEvent.click(await screen.findByRole('button', { name: 'Write what is on my mind' }));
    expect(await screen.findByText("We kept what you wrote earlier.")).toBeInTheDocument();
    expect(screen.getByText("I froze in the meeting.")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Say as much or as little/i)).toHaveValue("Half a thou");

    fireEvent.click(screen.getByRole("button", { name: "Start again" }));
    await waitFor(() => expect(screen.queryByText("I froze in the meeting.")).toBeNull());
    expect(Object.keys(localStorage).filter((k) => k.startsWith("theralink_draft_checkin"))).toHaveLength(0);
  });

  it.each([
    ["written words", { opening_answer: "This morning was rough" }, 1, 0],
    ["only a quick rating", { opening_answer: null, free_text: null }, 0, 1],
  ])("an entry from earlier today with %s is handled without losing anything", async (_label, earlier, inserts, updates) => {
    localStorage.clear();
    const original = mockSupabase.from.getMockImplementation()!;
    mockSupabase.from.mockImplementation((table: string) => {
      const b = original(table);
      if (table === "check_ins") b.maybeSingle = vi.fn(() => Promise.resolve({ data: { id: "earlier", ...earlier }, error: null })) as never;
      return b;
    });
    try {
      render(<CheckInFlow />, { initialEntries: ["/check-in"] });
      fireEvent.click(await screen.findByRole('button', { name: 'Write what is on my mind' }));
      const box = await screen.findByPlaceholderText(/Say as much or as little/i);
      fireEvent.change(box, { target: { value: "This evening is calmer." } });
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
      const box2 = await screen.findByPlaceholderText(/Say as much or as little/i);
      fireEvent.change(box2, { target: { value: "I rang my sister." } });
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
      fireEvent.click(await screen.findByText("That's everything for now"));
      await screen.findByRole("heading", { name: "Overall, how are you feeling?" });
      // Not sharing check-ins, so the app must not say the therapist sees it.
      expect(screen.queryByText(/Your therapist can see this check-in/)).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Good" }));
      fireEvent.click(screen.getByRole("button", { name: "See what might help" }));
      await waitFor(() => expect(screen.getByRole('button', { name: 'Talk to Thera about this' })).toBeInTheDocument(), { timeout: 5000 });
      expect(insertedPayloads.check_ins ?? []).toHaveLength(inserts);
      expect((updatedPayloads.check_ins ?? []).filter((p) => "opening_answer" in (p as object))).toHaveLength(updates);
    } finally {
      mockSupabase.from.mockImplementation(original);
    }
  });
});
