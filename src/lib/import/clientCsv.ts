import Papa from "papaparse";

export type ClientField = "name" | "email" | "phone" | "notes";
export interface ImportRow { name: string; email: string; phone: string; notes: string; }
export interface PreviewRow extends ImportRow { line: number; error?: string; }

export const MAX_IMPORT_ROWS = 500;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GUESSES: Record<ClientField, RegExp> = {
  name: /^(full\s*)?name$|client|patient|display/i,
  email: /e-?mail/i,
  phone: /phone|mobile|tel/i,
  notes: /note|comment/i,
};

export function parseCsv(text: string): string[][] {
  const result = Papa.parse<string[]>(text.replace(/^\uFEFF/, ""), { skipEmptyLines: "greedy" });
  const error = result.errors.find((e) => e.code !== "UndetectableDelimiter");
  if (error) throw new Error(`Row ${(error.row ?? 0) + 1}: ${error.message}`);
  return result.data;
}

/** Column index per field, guessed from header text; -1 when not found. */
export function guessMapping(header: string[]): Record<ClientField, number> {
  const used = new Set<number>();
  const pick = (f: ClientField) => {
    const i = header.findIndex((h, idx) => !used.has(idx) && GUESSES[f].test(h.trim()));
    if (i >= 0) used.add(i);
    return i;
  };
  const email = pick("email"); const phone = pick("phone"); const notes = pick("notes");
  return { name: pick("name"), email, phone, notes };
}

export function buildPreview(grid: string[][], map: Record<ClientField, number>): PreviewRow[] {
  const cell = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");
  return grid.slice(1).map((r, idx) => {
    const row: PreviewRow = {
      line: idx + 2,
      name: cell(r, map.name), email: cell(r, map.email).toLowerCase(),
      phone: cell(r, map.phone), notes: cell(r, map.notes),
    };
    if (!row.name) row.error = "Missing name";
    else if (row.email && !EMAIL.test(row.email)) row.error = "Email doesn't look right";
    return row;
  });
}
