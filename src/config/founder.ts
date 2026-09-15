/**
 * Single source of truth for the founder-only UI gate — kept in one place
 * rather than duplicated string literals so it isn't scattered across the
 * client bundle. This is a UI convenience only: the actual security
 * boundary is server-side (the founder_dashboard_data RPC checks
 * has_role(auth.uid(), 'admin') itself, via SECURITY DEFINER).
 */
export const FOUNDER_EMAIL = 'boluwatifeadegboro3@gmail.com';
