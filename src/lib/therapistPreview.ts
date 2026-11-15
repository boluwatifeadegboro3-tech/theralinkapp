/**
 * True when a therapist has explicitly chosen to view the client-facing
 * dashboard instead of their console — via the "Client dashboard" link in
 * TherapistLayout (which sets ?as=client and a sessionStorage flag), or
 * because the console already auto-opened once this session (so the
 * redirect effect won't fire again and the client screens should render
 * instead of a stuck splash).
 */
export function isPreviewingAsClient(userRole?: string | null): boolean {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).get('as') === 'client') return true;
  try {
    // Therapists only see client screens after explicitly choosing "Client dashboard".
    void userRole;
    return sessionStorage.getItem('therapist_preview_client') === '1';
  } catch { return false; }
}
