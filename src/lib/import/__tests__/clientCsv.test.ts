import { describe, it, expect } from "vitest";
import { parseCsv, guessMapping, buildPreview } from "../clientCsv";

describe("client CSV import", () => {
  const grid = parseCsv('Client Name,Email,Mobile\n"Doe, Jane",JANE@x.com,07\nBob,bad,\n,a@b.co,');
  const map = guessMapping(grid[0]);
  it("guesses columns from headers", () => {
    expect(map).toEqual({ name: 0, email: 1, phone: 2, notes: -1 });
  });
  it("flags rows without a name or with a bad email", () => {
    const rows = buildPreview(grid, map);
    expect(rows[0]).toMatchObject({ name: "Doe, Jane", email: "jane@x.com" });
    expect(rows[0].error).toBeUndefined();
    expect(rows[1].error).toBe("Email doesn't look right");
    expect(rows[2].error).toBe("Missing name");
  });
});
