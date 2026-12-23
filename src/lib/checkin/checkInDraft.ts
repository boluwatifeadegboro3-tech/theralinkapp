/**
 * An unfinished check-in, kept on this device so leaving the screen never
 * loses what someone wrote. The `theralink_draft_` prefix means signing out
 * clears it with every other draft. It lasts for the day it was written.
 */
export interface CheckInDraft {
  turns: { question: string; answer: string }[];
  question: string;
  draft: string;
  phase: 'chat' | 'closing';
  aiSummary: string | null;
  aiTags: string[];
  aiThemes: string[];
  aiZones: string[];
}

const keyFor = (userId: string) => `theralink_draft_checkin_${userId}`;
const isText = (v: unknown): v is string => typeof v === 'string';
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isText) : []);

export function saveCheckInDraft(userId: string, d: CheckInDraft): void {
  try {
    if (d.turns.length === 0 && !d.draft.trim()) localStorage.removeItem(keyFor(userId));
    else localStorage.setItem(keyFor(userId), JSON.stringify({ ...d, day: new Date().toDateString() }));
  } catch { /* storage blocked or full: the check-in still works */ }
}

export function clearCheckInDraft(userId: string): void {
  try { localStorage.removeItem(keyFor(userId)); } catch { /* nothing stored */ }
}

export function readCheckInDraft(userId: string): CheckInDraft | null {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<CheckInDraft> & { day?: string };
    const turns = (Array.isArray(d.turns) ? d.turns : []).filter((x) => isText(x?.question) && isText(x?.answer));
    const draft = isText(d.draft) ? d.draft : '';
    if (d.day !== new Date().toDateString() || !isText(d.question) || (turns.length === 0 && !draft.trim())) {
      clearCheckInDraft(userId);
      return null;
    }
    return {
      turns, draft, question: d.question, phase: d.phase === 'closing' ? 'closing' : 'chat',
      aiSummary: isText(d.aiSummary) ? d.aiSummary : null,
      aiTags: texts(d.aiTags), aiThemes: texts(d.aiThemes), aiZones: texts(d.aiZones),
    };
  } catch {
    return null;
  }
}
