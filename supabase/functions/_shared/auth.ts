// Shared JWT verification for edge functions.
// Uses supabase.auth.getClaims() which is compatible with the new asymmetric
// signing-key system (auth.getUser() fails to verify tokens under this scheme).
// Returns the same shape Supabase's auth.getUser() used to, so callers do not
// need to change how they destructure the response.
import { createClient } from "npm:@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";

export interface VerifiedUser {
  id: string;
  email: string | null;
  role?: string | null;
}

export async function verifyJwt(
  authHeaderOrToken: string | null | undefined,
): Promise<{ data: { user: VerifiedUser | null }; error: Error | null }> {
  if (!authHeaderOrToken) {
    return { data: { user: null }, error: new Error("Missing Authorization") };
  }
  const token = String(authHeaderOrToken).replace(/^Bearer\s+/i, "").trim();
  if (!token) {
    return { data: { user: null }, error: new Error("Missing Authorization") };
  }
  try {
    const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data, error } = await client.auth.getClaims(token);
    if (error || !data?.claims) {
      return { data: { user: null }, error: error ?? new Error("Invalid token") };
    }
    const c = data.claims as Record<string, unknown>;
    const sub = typeof c.sub === "string" ? c.sub : null;
    if (!sub) {
      return { data: { user: null }, error: new Error("Invalid token") };
    }
    return {
      data: {
        user: {
          id: sub,
          email: typeof c.email === "string" ? c.email : null,
          role: typeof c.role === "string" ? c.role : null,
        },
      },
      error: null,
    };
  } catch (e) {
    return { data: { user: null }, error: e instanceof Error ? e : new Error(String(e)) };
  }
}
