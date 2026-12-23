/**
 * The crisis plan, kept on this device as well as in the account, so it opens
 * with no internet. The `theralink_draft_` prefix means sign-out removes it.
 */
export interface CrisisContact { name: string; phone: string }
export interface CrisisPlan {
  warningSignals: string[];
  internalCopingStrategies: string[];
  distractionPeople: string[];
  distractionPlaces: string[];
  supportContacts: CrisisContact[];
  professionals: CrisisContact[];
  environmentSafety: string;
  reasonsForLiving: string;
}
export const EMPTY_CRISIS_PLAN: CrisisPlan = {
  warningSignals: [], internalCopingStrategies: [], distractionPeople: [], distractionPlaces: [],
  supportContacts: [], professionals: [], environmentSafety: '', reasonsForLiving: '',
};

const PREFIX = 'theralink_draft_crisis_plan_';
interface Stored { plan: CrisisPlan; /** Saved here but not yet in the account. */ pending: boolean }

export function toCrisisPlan(raw: unknown): CrisisPlan {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<CrisisPlan>;
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()) : []);
  const people = (v: unknown) => (Array.isArray(v) ? v : [])
    .filter((c): c is CrisisContact => !!c && typeof c === 'object' && typeof c.name === 'string')
    .map((c) => ({ name: c.name, phone: typeof c.phone === 'string' ? c.phone : '' }));
  return {
    warningSignals: list(r.warningSignals),
    internalCopingStrategies: list(r.internalCopingStrategies),
    distractionPeople: list(r.distractionPeople),
    distractionPlaces: list(r.distractionPlaces),
    supportContacts: people(r.supportContacts),
    professionals: people(r.professionals),
    environmentSafety: typeof r.environmentSafety === 'string' ? r.environmentSafety : '',
    reasonsForLiving: typeof r.reasonsForLiving === 'string' ? r.reasonsForLiving : '',
  };
}

export const hasCrisisPlan = (p: CrisisPlan | null | undefined): p is CrisisPlan =>
  !!p && Object.values(p).some((v) => (typeof v === 'string' ? !!v.trim() : v.length > 0));

function read(key: string): Stored | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Stored>;
    return { plan: toCrisisPlan(parsed.plan), pending: parsed.pending === true };
  } catch { return null; }
}
export const readLocalCrisisPlan = (userId: string) => read(PREFIX + userId);

/** Whichever plan is on this device, for when the account cannot be checked (no internet). */
export function readAnyLocalCrisisPlan(): CrisisPlan | null {
  try {
    const key = Object.keys(localStorage).find((k) => k.startsWith(PREFIX));
    return key ? read(key)?.plan ?? null : null;
  } catch { return null; }
}
/** True when the plan really is stored on this device. */
export function writeLocalCrisisPlan(userId: string, plan: CrisisPlan, pending: boolean): boolean {
  try { localStorage.setItem(PREFIX + userId, JSON.stringify({ plan, pending })); return true; } catch { return false; }
}
