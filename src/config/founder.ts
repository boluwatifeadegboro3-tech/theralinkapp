/**
 * Single source of truth for the founder-only UI gate — kept in one place
 * rather than duplicated string literals so it isn't scattered across the
 * client bundle. This is a UI convenience only: the actual security
 * boundary is server-side (every founder_* function checks `is_founder()`,
 * which needs this account and its admin role).
 */
export const FOUNDER_EMAIL = 'boluwatifeadegboro3@gmail.com';
