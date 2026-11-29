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

import { saveToolEntry, invalidateToolkitSharingPrefCache } from "../toolEntry";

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

  it("defaults to not shared when the user has no preference row", async () => {
    await saveToolEntry({ userId: "user-1", toolType: "habit_tracker", entryData: { a: 1 } });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ user_id: "user-1", tool_type: "habit_tracker", is_shared_with_therapist: false }),
    );
  });

  it("snapshots is_shared_with_therapist true when the user has opted in", async () => {
    maybeSingle.mockResolvedValue({ data: { ai_toolkit_sharing_enabled: true }, error: null });

    await saveToolEntry({ userId: "user-2", toolType: "trigger_tracker", entryData: { b: 2 } });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ is_shared_with_therapist: true }),
    );
  });

  it("defaults to not shared if the preference lookup fails, rather than risk sharing", async () => {
    maybeSingle.mockRejectedValue(new Error("network error"));

    await saveToolEntry({ userId: "user-3", toolType: "cold_reset", entryData: {} });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ is_shared_with_therapist: false }),
    );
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

  it("caches the sharing preference so repeat saves for the same user don't re-query it", async () => {
    maybeSingle.mockResolvedValue({ data: { ai_toolkit_sharing_enabled: true }, error: null });

    await saveToolEntry({ userId: "user-5", toolType: "self_soothing_kit", entryData: {} });
    await saveToolEntry({ userId: "user-5", toolType: "self_soothing_kit", entryData: {} });

    expect(select).toHaveBeenCalledTimes(1);
    expect(insert).toHaveBeenCalledTimes(2);
  });

  it("invalidateToolkitSharingPrefCache forces the next save to re-read the preference", async () => {
    maybeSingle.mockResolvedValue({ data: { ai_toolkit_sharing_enabled: false }, error: null });
    await saveToolEntry({ userId: "user-6", toolType: "urge_surfing", entryData: {} });
    expect(select).toHaveBeenCalledTimes(1);

    invalidateToolkitSharingPrefCache("user-6");
    maybeSingle.mockResolvedValue({ data: { ai_toolkit_sharing_enabled: true }, error: null });
    await saveToolEntry({ userId: "user-6", toolType: "urge_surfing", entryData: {} });

    expect(select).toHaveBeenCalledTimes(2);
    expect(insert).toHaveBeenLastCalledWith(
      expect.objectContaining({ is_shared_with_therapist: true }),
    );
  });
});
