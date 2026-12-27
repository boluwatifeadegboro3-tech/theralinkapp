/**
 * Exercises for people who may be unsafe at home. Someone else may look at the
 * phone, so nothing written is ever saved, sent or asked about later, no
 * "unsaved work" question gets in the way of leaving, and every page has a
 * quick way out.
 */
const KEEPS_NOTHING: ReadonlySet<string> = new Set(['unsafe-signs', 'unsafe-safety-plan', 'unsafe-one-person']);
export const keepsNothing = (id: string) => KEEPS_NOTHING.has(id);

/** An ordinary page that explains itself. Replaces this one, so Back does not return to it. */
export const NEUTRAL_PAGE = 'https://www.google.com/search?q=weather';
