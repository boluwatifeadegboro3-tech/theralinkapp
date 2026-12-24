/**
 * The app's crisis check. There is one list for the app, the edge functions and
 * the database; it lives with the edge functions because they can only load
 * files from their own folder. Change it there.
 */
export { scanForCrisisLanguage, scanLatestTurn, type RiskCategory, type RiskScanResult } from '../../supabase/functions/_shared/risk-keywords';
