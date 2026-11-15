// Shared outbound-invitation guard. Invitation emails go to an address the
// sender chooses, so every invite path runs these checks before sending:
//  - the sender has confirmed their own email address (no throwaway accounts)
//  - the recipient is not on the suppression list (bounced / unsubscribed)
//  - a single recipient address can only receive a few invitations per week
//    in total, no matter how many different accounts try to invite them
// Invitation emails never carry sender-written free text; personal notes are
// shown inside Theralink after the recipient opens the invite.
import { checkRateLimit } from "./rate-limit.ts";
import { isEmailSuppressed } from "./suppressed-emails.ts";

const RECIPIENT_WEEKLY_CAP = 3;
const WEEK_SECONDS = 7 * 24 * 60 * 60;

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// deno-lint-ignore no-explicit-any
export async function senderHasConfirmedEmail(admin: any, userId: string): Promise<boolean> {
  try {
    const { data, error } = await admin.auth.admin.getUserById(userId);
    if (error || !data?.user) return false;
    return !!(data.user.email_confirmed_at || data.user.confirmed_at);
  } catch {
    return false;
  }
}

export type RecipientBlock = "suppressed" | "recipient_limit" | null;

// deno-lint-ignore no-explicit-any
export async function checkInviteRecipient(admin: any, email: string): Promise<RecipientBlock> {
  const normalized = email.trim().toLowerCase();
  if (await isEmailSuppressed(admin, normalized)) return "suppressed";
  // Key on a hash so the rate-limit table never stores the address itself.
  const key = `invite-recipient:${await sha256Hex(normalized)}`;
  const rl = await checkRateLimit(key, RECIPIENT_WEEKLY_CAP, WEEK_SECONDS);
  if (!rl.allowed) return "recipient_limit";
  return null;
}
