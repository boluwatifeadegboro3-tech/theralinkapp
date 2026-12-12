import { base64UrlEncode } from "./push.ts";

function assertEncoded(input: Uint8Array | ArrayBuffer | string, expected: string) {
  const actual = base64UrlEncode(input);
  if (actual !== expected) throw new Error(`Expected ${expected}, got ${actual}`);
}

Deno.test("push encoding accepts byte arrays and uses URL-safe characters without padding", () => {
  assertEncoded(new Uint8Array([251, 255]), "-_8");
});

Deno.test("push encoding respects the exact byte view rather than its full backing buffer", () => {
  const bytes = new Uint8Array([0, 251, 255, 0]);
  assertEncoded(bytes.subarray(1, 3), "-_8");
});

Deno.test("push encoding accepts owned ArrayBuffers and strings", () => {
  assertEncoded(new Uint8Array([102, 111, 111]).buffer, "Zm9v");
  assertEncoded("foo", "Zm9v");
  assertEncoded(new Uint8Array(), "");
});