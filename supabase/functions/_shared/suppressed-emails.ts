// Shared "is this address on our local suppression list" check, for every
// function that calls Resend directly (as opposed to the Lovable-managed
// email path, which enforces suppression on its own and is the only writer
// of this table -- see handle-email-events/index.ts).
//
// Only closes the "known suppression" half of the suppression-list gap
// documented in THIRD_PARTY_SECURITY_REVIEW.md's Resend section: it
// consults rows this app has already recorded (bounce/complaint/unsubscribe
// events relayed through handle-email-events). It is not a Resend
// bounce/complaint webhook listener for the direct-Resend path -- wiring
// that needs Resend dashboard configuration this codebase can't do.

// Minimal shape every function's Supabase client satisfies, regardless of
// which supabase-js version/import style it uses.
interface SuppressionClient {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        maybeSingle(): Promise<{ data: unknown; error: { message: string } | null }>;
      };
    };
  };
}

/**
 * Returns true if `email` has a row in `suppressed_emails` (a prior bounce,
 * spam complaint, or unsubscribe recorded by handle-email-events).
 *
 * Fails open (returns false) on a lookup error -- a transient DB hiccup on
 * this check should not block sending mail that would otherwise have gone
 * out fine; the error is logged so it's visible, matching how these
 * functions already treat email-sending itself as best-effort.
 */
export async function isEmailSuppressed(
  supabase: SuppressionClient,
  email: string | null | undefined,
): Promise<boolean> {
  if (!email) return false;
  const { data, error } = await supabase
    .from('suppressed_emails')
    .select('email')
    .eq('email', email.toLowerCase())
    .maybeSingle();
  if (error) {
    console.error('[suppressed-emails] lookup failed, sending anyway', { message: error.message });
    return false;
  }
  return !!data;
}
