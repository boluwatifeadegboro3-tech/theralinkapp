// Stripe requires both capabilities even though session Checkout uses direct charges.
export const SESSION_PAYMENT_CAPABILITIES = {
  card_payments: { requested: true },
  transfers: { requested: true },
} as const;