/** Read original answers, not an AI summary of them. Never turn assistant questions into evidence. */
export function focusCheckInText(row: Record<string, unknown> | null): string {
  if (!row) return '';
  const notes = row.additional_notes && typeof row.additional_notes === 'object' ? row.additional_notes as Record<string, unknown> : {};
  const turns = Array.isArray(notes.turns) ? notes.turns : [];
  const answers = turns.flatMap((t) => t && typeof t === 'object' && typeof t.answer === 'string' ? [t.answer] : []);
  const words = [row.opening_answer, row.one_sentence, row.free_text, notes.context_answer, notes.would_help, ...answers];
  return [...new Set(words.filter((v): v is string => typeof v === 'string' && v.trim().length > 0))].join('\n');
}

/** Exact or unique label match only: no arbitrary assignment to an unrelated area. */
export function matchFocusConcern(raw: string, labels: string[]): string | null {
  const value = raw.trim().toLowerCase();
  const exact = labels.find((label) => label.trim().toLowerCase() === value);
  if (exact) return exact;
  if (!value) return null;
  const matches = labels.filter((label) => label.trim().toLowerCase().includes(value) || value.includes(label.trim().toLowerCase()));
  return matches.length === 1 ? matches[0] : null;
}

/** A check-in's new concerns may join selected areas only with evidence in the person's original answers. */
export function focusWrittenConcerns(row: Record<string, unknown> | null, selectedLabels: string[]) {
  const notes = row?.additional_notes && typeof row.additional_notes === 'object' ? row.additional_notes as Record<string, unknown> : {};
  const list = Array.isArray(notes.concerns) ? notes.concerns : [];
  const original = focusCheckInText(row).toLowerCase();
  const known = new Set(selectedLabels.map((label) => label.toLowerCase()));
  const out: { label: string; context: string }[] = [];
  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const label = typeof item.label === 'string' ? item.label.trim() : '';
    const evidence = typeof item.evidence === 'string' ? item.evidence.trim() : '';
    if (!label || evidence.length < 4 || !original.includes(evidence.toLowerCase()) || known.has(label.toLowerCase())) continue;
    known.add(label.toLowerCase());
    out.push({ label, context: evidence });
  }
  return out;
}
