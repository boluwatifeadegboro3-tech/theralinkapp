/**
 * When a backend function answers with an error status, the client library
 * leaves `data` empty and keeps the function's JSON body on `error.context`.
 * Read it so people see the function's own plain-language reason.
 */
export async function readFunctionError(
  error: unknown,
  data?: unknown,
): Promise<{ code?: string; error?: string } | null> {
  if (data && typeof data === 'object' && ('error' in data || 'code' in data)) {
    return data as { code?: string; error?: string };
  }
  try {
    const ctx = (error as { context?: Response } | null)?.context;
    if (ctx && typeof ctx.clone === 'function') return await ctx.clone().json();
    if (ctx && typeof ctx.json === 'function') return await ctx.json();
  } catch {
    /* body wasn't JSON */
  }
  return null;
}
