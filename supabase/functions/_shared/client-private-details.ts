/**
 * What the therapist keeps about a client for themselves (goals, the name they
 * gave the client) lives in therapist_client_private_details, which clients
 * cannot read. Falls back to the connection's own settings when there is no
 * row, or while the table does not exist yet.
 */
export async function privateClientDetails(
  // deno-lint-ignore no-explicit-any
  db: any,
  relationship: { id: string; settings?: unknown },
): Promise<Record<string, unknown>> {
  const { data, error } = await db
    .from("therapist_client_private_details")
    .select("details")
    .eq("therapist_client_id", relationship.id)
    .maybeSingle();
  if (error) console.error("private client details unavailable", error.code);
  return { ...((relationship.settings ?? {}) as Record<string, unknown>), ...((data?.details ?? {}) as Record<string, unknown>) };
}
