// Removes personal contact details (email addresses) from values before they
// are written to server logs. Keys that look like email/recipient fields are
// dropped and any email-shaped string is masked.
const EMAIL_KEY = /^(e-?mail|to|recipient|recipientemail|useremail|therapistemail|customer_email)$/i;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

export function redactForLog(value: unknown, depth = 0): unknown {
  if (depth > 6 || value == null) return value;
  if (typeof value === "string") return value.replace(EMAIL_RE, "[redacted-email]");
  if (Array.isArray(value)) return value.map((v) => redactForLog(v, depth + 1));
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (EMAIL_KEY.test(k) || /email/i.test(k)) continue;
      out[k] = redactForLog(v, depth + 1);
    }
    return out;
  }
  return value;
}
