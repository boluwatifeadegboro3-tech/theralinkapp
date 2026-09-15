/**
 * Window events that let a "necessary setup" screen tell the app tour it can
 * resume. A tour step marks itself with one of these via `pausesTourFor`;
 * the screen it sends the person to dispatches the same event once they've
 * actually saved, so the tour picks back up automatically instead of just
 * vanishing the moment they navigate away.
 */
export const THERAPIST_SETUP_SAVED_EVENT = 'theralink:therapist-setup-saved';

export function announceTherapistSetupSaved() {
  window.dispatchEvent(new CustomEvent(THERAPIST_SETUP_SAVED_EVENT));
}
