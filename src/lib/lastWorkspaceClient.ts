/**
 * Remembers, on this device, the person a therapist last had open in the
 * workspace, so Home's Workspace button returns straight to them. A
 * convenience only: storage can be blocked, so every access is guarded.
 */
const key = (therapistId: string) => `tl_last_workspace_client:${therapistId}`;

export function rememberWorkspaceClient(therapistId: string | undefined, clientUserId: string | undefined) {
  if (!therapistId || !clientUserId) return;
  try { localStorage.setItem(key(therapistId), clientUserId); } catch { /* storage unavailable */ }
}

export function lastWorkspaceClient(therapistId: string | undefined): string | null {
  if (!therapistId) return null;
  try { return localStorage.getItem(key(therapistId)); } catch { return null; }
}

/** The person Workspace should open: last opened, else the first real person, else the example. */
export function pickWorkspaceClient<T extends { client_user_id?: string | null; is_demo?: boolean | null }>(
  clients: T[], lastId: string | null,
): T | null {
  const withAccount = clients.filter((c) => !!c.client_user_id);
  return withAccount.find((c) => c.client_user_id === lastId)
    ?? withAccount.find((c) => !c.is_demo)
    ?? withAccount[0]
    ?? null;
}
