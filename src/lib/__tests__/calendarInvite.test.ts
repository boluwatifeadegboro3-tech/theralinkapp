import { describe, it, expect } from "vitest";
import { buildSessionIcs, googleCalendarUrl, CALENDAR_EVENT_TITLE } from "../calendarInvite";

const session = {
  id: "s1",
  start: new Date("2026-11-24T09:00:00Z"),
  durationMinutes: 50,
  joinPageUrl: "https://theralinkapp.me/my-therapist",
};

describe("session calendar invite", () => {
  it("starts and ends at the booked time in UTC", () => {
    const ics = buildSessionIcs(session, new Date("2026-11-22T00:00:00Z"));
    expect(ics).toContain("DTSTART:20261124T090000Z");
    expect(ics).toContain("DTEND:20261124T095000Z");
  });

  it("uses 50 minutes when the length is missing", () => {
    expect(buildSessionIcs({ ...session, durationMinutes: null })).toContain("DTEND:20261124T095000Z");
  });

  it("keeps the title neutral and reminds 30 minutes before", () => {
    const ics = buildSessionIcs(session);
    expect(CALENDAR_EVENT_TITLE).toBe("Theralink session");
    expect(ics).not.toMatch(/therapy/i);
    expect(ics).toContain("TRIGGER:-PT30M");
  });

  it("links Google Calendar to the same times", () => {
    expect(googleCalendarUrl(session)).toContain("dates=20261124T090000Z%2F20261124T095000Z");
  });
});
