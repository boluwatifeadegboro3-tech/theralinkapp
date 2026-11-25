/**
 * Fired whenever a Toolkit exercise successfully saves what someone wrote,
 * whichever table it saves to. The Toolkit listens so it stops warning
 * "Leave without saving?" once the work is safely stored.
 */
export const TOOL_WORK_SAVED = 'theralink:tool-work-saved';

export function markToolWorkSaved() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(TOOL_WORK_SAVED));
}
