import { describe, it, expect, vi, beforeEach } from "vitest";

const { insert, from } = vi.hoisted(() => {
  const insert = vi.fn().mockResolvedValue({ data: null, error: null });
  const from = vi.fn().mockReturnValue({ insert });
  return { insert, from };
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from },
}));

import { saveMomentCheckIn } from "../momentCheckIn";

describe("saveMomentCheckIn", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("writes a check_ins row tagged as a moment", async () => {
    await saveMomentCheckIn({ userId: "user-1", momentType: "anger" });

    expect(from).toHaveBeenCalledWith("check_ins");
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: "user-1",
        entry_type: "moment",
        mode: "moment",
        moment_type: "anger",
      }),
    );
  });

  it("trims free text and trigger text, storing null when empty", async () => {
    await saveMomentCheckIn({ userId: "user-2", momentType: "anxious", freeText: "  worried about the exam  ", triggerText: "  an email  " });

    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ free_text: "worried about the exam", trigger_text: "an email" }),
    );

    insert.mockClear();
    await saveMomentCheckIn({ userId: "user-2", momentType: "anxious", freeText: "   ", triggerText: undefined });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ free_text: null, trigger_text: null }),
    );
  });

  it("carries the better/same/worse answer through as helped_response", async () => {
    await saveMomentCheckIn({ userId: "user-3", momentType: "numb", helpedResponse: "better" });
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ helped_response: "better" }));

    insert.mockClear();
    await saveMomentCheckIn({ userId: "user-3", momentType: "numb" });
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({ helped_response: null }));
  });

  it("never sets is_shared_with_therapist, leaving the column default (false) in force", async () => {
    await saveMomentCheckIn({ userId: "user-4", momentType: "grief" });
    const payload = insert.mock.calls[0][0];
    expect(payload).not.toHaveProperty("is_shared_with_therapist");
  });
});
