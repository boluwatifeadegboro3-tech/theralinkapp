import { assert, assertStringIncludes } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { therapistNote } from "./therapist-note.ts";

Deno.test("someone without a therapist is never sent to a session", () => {
  const note = therapistNote(false, true);
  assertStringIncludes(note, "no therapist connected");
  assertStringIncludes(note, 'Never say \"your therapist\"');
});

Deno.test("someone with a therapist may be pointed to their next session", () => {
  assertStringIncludes(therapistNote(true, true), "next session");
});

Deno.test("a failed read is not treated as having no therapist", () => {
  const note = therapistNote(false, false);
  assert(!note.includes("no therapist connected"));
  assertStringIncludes(note, "do not know");
});
