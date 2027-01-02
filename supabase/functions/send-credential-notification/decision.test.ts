import { assertEquals } from "https://deno.land/std@0.190.0/testing/asserts.ts";
import { decisionToSend, plainReason } from "./decision.ts";

Deno.test("nothing saved means nothing is sent", () => {
  assertEquals(decisionToSend(null, null), null);
});

Deno.test("the most recently saved decision is the one sent", () => {
  const older = { rejection_reason: "old", reviewed_at: "2027-01-01T00:00:00Z" };
  const newer = { rejection_reason: "new", reviewed_at: "2027-01-02T00:00:00Z" };
  assertEquals(decisionToSend(older, newer), newer);
  assertEquals(decisionToSend(newer, older), newer);
  assertEquals(decisionToSend(older, null), older);
});

Deno.test("a reason carries no markup or links", () => {
  assertEquals(plainReason('<a href="x">Click</a> see https://evil.example now'), "Click see now");
  assertEquals(plainReason("   "), undefined);
  assertEquals(plainReason(null), undefined);
});
