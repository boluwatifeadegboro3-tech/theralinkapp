import { describe, it, expect, vi, beforeEach } from "vitest";

const { maybeSingle, selectEqChain, select, insert, from } = vi.hoisted(() => {
  const maybeSingle = vi.fn();
  const selectEqChain = { eq: vi.fn(), maybeSingle };
  selectEqChain.eq.mockReturnValue(selectEqChain);
  const select = vi.fn().mockReturnValue(selectEqChain);
  const insertSelect = vi.fn().mockResolvedValue({ data: [{ id: "e1" }], error: null });
  const insert = vi.fn().mockReturnValue({ select: insertSelect });
  const from = vi.fn().mockImplementation((table: string) => {
    if (table === "user_preferences") return { select };
    if (table === "user_tool_entries") return { insert };
    throw new Error(`unexpected table in test: ${table}`);
  });
  return { maybeSingle, selectEqChain, select, insert, from };
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from },
}));

import { CRISIS_WORDS_EVENT, resetCrisisWatch } from "../crisisWatch";
import { saveToolEntry } from "../toolEntry";

describe("saveToolEntry", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectEqChain.eq.mockReturnValue(selectEqChain);
    select.mockReturnValue(selectEqChain);
    from.mockImplementation((table: string) => {
      if (table === "user_preferences") return { select };
      if (table === "user_tool_entries") return { insert };
      throw new Error(`unexpected table in test: ${table}`);
    });
    insert.mockReturnValue({ select: vi.fn().mockResolvedValue({ data: [{ id: "e1" }], error: null }) });
    maybeSingle.mockResolvedValue({ data: null, error: null });
  });

  it("leaves sharing to the database so the person's Privacy switches decide", async () => {
    await saveToolEntry({ userId: "user-1", toolType: "habit_tracker", entryData: { a: 1 } });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: "user-1", tool_type: "habit_tracker" }),
    );
    expect(insert).toHaveBeenCalledWith(expect.not.objectContaining({ is_shared_with_therapist: expect.anything() }));
    expect(select).not.toHaveBeenCalled();
  });

  it("marks a save finished unless the practice was stopped early", async () => {
    await saveToolEntry({ userId: "user-4", toolType: "focus_block", entryData: {} });
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ completed_at: expect.any(String) }));

    insert.mockClear();
    await saveToolEntry({ userId: "user-4", toolType: "focus_block", entryData: {}, inProgress: true });
    expect(insert).toHaveBeenCalledWith(expect.not.objectContaining({ completed_at: expect.anything() }));

    insert.mockClear();
    await saveToolEntry({ userId: "user-4", toolType: "focus_block", entryData: {}, completedAt: "2026-01-01T00:00:00.000Z" });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ completed_at: "2026-01-01T00:00:00.000Z" }),
    );
  });

  it("reads the person's words for the crisis check, not the exercise's own title", async () => {
    resetCrisisWatch();
    const opened = vi.fn();
    window.addEventListener(CRISIS_WORDS_EVENT, opened);
    const title = "What helps when I hear voices";
    await saveToolEntry({ userId: "u", toolType: "x", entryData: { title, answers: { say: "Washing-up now" }, state: {} } });
    expect(opened).not.toHaveBeenCalled();
    await saveToolEntry({ userId: "u", toolType: "x", entryData: { title, answers: { say: "I want to kill myself" }, state: {} } });
    expect(opened).toHaveBeenCalledTimes(1);
    window.removeEventListener(CRISIS_WORDS_EVENT, opened);
  });
});
