/** Detail of one shared entry, from get_client_shared_entry_for_therapist. */
export interface SharedCheckInDetail {
  kind: 'check_in';
  created_at: string;
  turns: { question?: string; answer?: string }[] | null;
  opening_question: string | null;
  opening_answer: string | null;
  one_sentence: string | null;
  prompt_response: string | null;
  free_text: string | null;
  trigger_text: string | null;
  feeling_words: string[] | null;
  own_word: string | null;
  body_zones: string[] | null;
  carrying: string | null;
  plan: { title?: string; detail?: string }[] | null;
  helped: string | null;
  /** Theralink's closing reply to the check-in, when there was one. */
  reflection?: string | null;
}

export interface SharedToolDetail {
  kind: 'tool';
  created_at: string;
  completed_at: string | null;
  tool_type: string | null;
  entry_data: unknown;
}

export interface SharedCaptureDetail {
  kind: 'capture';
  created_at: string;
  text: string | null;
  audio_transcript: string | null;
}

export type SharedEntryDetail = SharedCheckInDetail | SharedToolDetail | SharedCaptureDetail;

/** Keys that are bookkeeping, never something the client wrote. */
const HIDDEN_KEY = /(^id$|_id$|Id$|^version$|^state$|^source$|^step$|^stage$|^route$|^slug$|^status$|^completed$|^in_progress$|^started_at$|^updated_at$|^created_at$|^timestamp$|^mood_after$|score|^mood$|^stress|^sleep|^energy|_int$)/i;

/** "nextMove" / "next_move" -> "Next move". */
export function humaniseKey(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : key;
}

function valueText(v: unknown): string | null {
  if (v == null) return null;
  if (typeof v === 'string') return v.trim() || null;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return null; // ticks without words add nothing to read
  if (Array.isArray(v)) {
    const parts = v.map(valueText).filter((x): x is string => !!x);
    return parts.length ? parts.join('\n') : null;
  }
  if (typeof v === 'object') {
    const parts = Object.entries(v as Record<string, unknown>)
      .filter(([k]) => !HIDDEN_KEY.test(k))
      .map(([k, x]) => {
        const s = valueText(x);
        return s ? `${humaniseKey(k)}: ${s}` : null;
      })
      .filter((x): x is string => !!x);
    return parts.length ? parts.join('\n') : null;
  }
  return null;
}

/** Every answer the client entered, labelled, in the order saved. */
export function entryFields(data: unknown): { label: string; value: string }[] {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    const s = valueText(data);
    return s ? [{ label: '', value: s }] : [];
  }
  return Object.entries(data as Record<string, unknown>)
    .filter(([k]) => !HIDDEN_KEY.test(k))
    .map(([k, v]) => ({ label: humaniseKey(k), value: valueText(v) }))
    .filter((f): f is { label: string; value: string } => !!f.value);
}

export function moodAfter(data: unknown): 'better' | 'same' | 'worse' | null {
  const m = (data as Record<string, unknown> | null)?.mood_after;
  return m === 'better' || m === 'same' || m === 'worse' ? m : null;
}
