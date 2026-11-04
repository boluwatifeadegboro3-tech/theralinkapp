import { describe, it, expect } from "vitest";
import { isAccountLocked } from "../accountModeration";

describe("isAccountLocked", () => {
  it("is unlocked for a null profile (not yet loaded)", () => {
    expect(isAccountLocked(null)).toBe(false);
  });

  it("is unlocked for a normal, unmoderated profile", () => {
    expect(isAccountLocked({ is_banned: false, suspended_until: null })).toBe(false);
  });

  it("is locked when banned, regardless of suspended_until", () => {
    expect(isAccountLocked({ is_banned: true, suspended_until: null })).toBe(true);
  });

  it("is locked while a suspension is still in the future", () => {
    const until = new Date(Date.now() + 60_000).toISOString();
    expect(isAccountLocked({ is_banned: false, suspended_until: until })).toBe(true);
  });

  it("is unlocked once a suspension's end time has passed", () => {
    const until = new Date(Date.now() - 60_000).toISOString();
    expect(isAccountLocked({ is_banned: false, suspended_until: until })).toBe(false);
  });
});
