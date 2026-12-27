/**
 * Fired whenever a Toolkit exercise successfully saves what someone wrote,
 * whichever table it saves to. The Toolkit listens so it stops warning
 * "Leave without saving?" once the work is safely stored.
 */
export const TOOL_WORK_SAVED = 'theralink:tool-work-saved';

let version = 0;
/** Goes up with every save, so lists of saved work know their copy is out of date. */
export const toolWorkVersion = () => version;

export function markToolWorkSaved() {
  version += 1;
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(TOOL_WORK_SAVED));
}
