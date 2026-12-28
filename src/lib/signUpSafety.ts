import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { SELF_HARM_ITEM_ID, type UserLifeExperience } from '@/lib/lifeExperiences';

/**
 * People can write freely while signing up, before they have an account. When
 * their words suggest danger, the screen shows human help beside them. It only
 * points to people: nothing is blocked, removed or sent anywhere.
 */
export const soundsLikeDanger = (text: string | undefined): boolean => !!text?.trim() && scanForCrisisLanguage(text).flagged;

/** A choice that calls for help: the self-harm one, or danger in the person's own words. */
export const choiceNeedsHelp = (id: string): boolean =>
  id === SELF_HARM_ITEM_ID || (id.startsWith('custom:') && soundsLikeDanger(id.slice('custom:'.length)));

/** Anything chosen, or written about a choice still selected, that calls for help. */
export const answersNeedHelp = (value: UserLifeExperience[], details: Record<string, string>): boolean =>
  value.some((v) => v.items.some((id) => choiceNeedsHelp(id) || soundsLikeDanger(details[id.replace(/^custom:/, '')])));
