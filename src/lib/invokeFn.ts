import { supabase } from "@/integrations/supabase/client";

/**
 * Invoke an edge function with a guaranteed-fresh access token.
 *
 * `supabase.functions.invoke` attaches whatever token is currently cached,
 * which can already be expired (or revoked after a failed refresh) — the
 * function then replies 401 {"error":"unauthorized"}. This helper reads the
 * session first (which refreshes it when needed) and retries once after an
 * explicit refresh if the call still comes back unauthorized.
 */
export async function invokeFn<T = any>(
  name: string,
  body: Record<string, unknown> = {},
): Promise<{ data: T | null; error: unknown | null }> {
  const call = async (token?: string) =>
    supabase.functions.invoke(name, {
      body,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

  const { data: sessionData } = await supabase.auth.getSession();
  let token = sessionData.session?.access_token;

  let res = await call(token);
  const isUnauthorized = (err: any) =>
    !!err && (err.status === 401 || /401|unauthorized/i.test(String(err?.message ?? "")));

  if (isUnauthorized(res.error)) {
    const { data: refreshed } = await supabase.auth.refreshSession();
    token = refreshed.session?.access_token;
    if (token) res = await call(token);
  }

  return { data: (res.data as T) ?? null, error: res.error ?? null };
}
