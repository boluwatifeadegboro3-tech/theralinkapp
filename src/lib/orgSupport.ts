/** tel:, https: or nothing, so a typed phone number or web address becomes a working link. */
export function supportHref(contact: string): string | null {
  const c = contact.trim();
  if (/^https?:\/\//i.test(c)) return c;
  if (/^www\./i.test(c)) return `https://${c}`;
  const digits = c.replace(/[^\d+]/g, '');
  return digits.length >= 3 && /^[\d\s()+-]+$/.test(c) ? `tel:${digits}` : null;
}
