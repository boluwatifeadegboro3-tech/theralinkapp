import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { wholeSentences } from "./whole-sentences.ts";

Deno.test("a short step is left as written", () => {
  assertEquals(wholeSentences("Message her today.  Ask for a date.", 420), "Message her today. Ask for a date.");
});

Deno.test("a long step ends on a whole sentence, never mid-word", () => {
  const text = 'Take ten minutes in your notes app. Start with: "I need a date and an amount from you." Add the amount she owes and the date you lent it so nothing is left vague.';
  assertEquals(wholeSentences(text, 100), 'Take ten minutes in your notes app. Start with: "I need a date and an amount from you."');
});

Deno.test("one very long sentence ends on a whole word", () => {
  assertEquals(wholeSentences("Write down everything you remember about the conversation with your sister", 30), "Write down everything you\u2026");
});
