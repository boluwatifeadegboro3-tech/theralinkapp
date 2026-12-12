import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { returnOrigin } from "./return-origin.ts";

Deno.test("returns to the live site and this project's own addresses", () => {
  assertEquals(returnOrigin("https://www.theralinkapp.me"), "https://www.theralinkapp.me");
  assertEquals(returnOrigin("https://theralinkapp.lovable.app/thera"), "https://theralinkapp.lovable.app");
});

Deno.test("another app's lovable.app address falls back to the live site", () => {
  assertEquals(returnOrigin("https://someone-else.lovable.app"), "https://theralinkapp.me");
  assertEquals(returnOrigin("https://theralinkapp.me.evil.lovable.app"), "https://theralinkapp.me");
  assertEquals(returnOrigin("http://theralinkapp.me"), "https://theralinkapp.me");
  assertEquals(returnOrigin(undefined), "https://theralinkapp.me");
  assertEquals(returnOrigin("not a url"), "https://theralinkapp.me");
});
