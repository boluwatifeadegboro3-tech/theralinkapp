import { FOCUS_TOPICS } from '@/config/focusTopics';
import { scanForCrisisLanguage } from '@/lib/riskDetection';

/**
 * Words people type about what they are going through, and the focus area each
 * one is closest to. It lets an area in someone's own words, or a note beside
 * an area, lead to the right topics too. Runs on the device; nothing is sent.
 */
const WORDS: [RegExp, string][] = [
  [/\b(miscarr\w*|stillb\w+|pregnancy loss|lost (my|our|the) baby|ivf|infertil\w+|trying for a baby)\b/i, 'pregnancy_loss'],
  [/\b(divorc\w*|separat(ed|ion)|break ?up|broke up|broken up|dumped|heartb\w+|my ex|ex[- ](wife|husband|partner|girlfriend|boyfriend))\b/i, 'breakup_or_divorce'],
  [/\b(cheat(ed|ing)|affair|betray\w*|lied to me|let me down)\b/i, 'someone_let_me_down'],
  [/\b(hits? me|hurts? me|abus(e|ed|ive|ing)|controls? me|controlling (partner|husband|wife|boyfriend|girlfriend)|scared of (him|her|them|my))\b/i, 'dont_feel_emotionally_safe'],
  [/\b(died|passed away|funeral|bereave\w*|griev\w*|grief|death of|lost my (mum|mom|mother|dad|father|parent|brother|sister|son|daughter|husband|wife|partner|friend|gran\w*|dog|cat))\b/i, 'grieving_someone'],
  [/\b(panic\w*)\b/i, 'panic_attacks'],
  [/\b(sleep\w*|insomnia|awake (at|all) night|lying awake|nightmares?)\b/i, 'sleep_stopped_working'],
  [/\b(manager|boss|workplace|my job|at work|workload|deadlines?|colleagues?|co-?workers?|office)\b/i, 'work_stressing_me'],
  [/\b(exams?|revision|university|college|school ?work|essays?|dissertation|studying|grades?)\b/i, 'pressure_to_succeed'],
  [/\b(redundan\w*|laid off|unemploy\w*|sacked|fired|lost my job|job ?hunt\w*|interviews?)\b/i, 'job_loss_or_change'],
  [/\b(debts?|money|bills|rent|mortgage|overdraft|afford|financ\w*)\b/i, 'worried_about_money'],
  [/\b(newborn|new baby|postnatal|postpartum|birth)\b/i, 'new_baby'],
  [/\b(teenager|teenage (son|daughter))\b/i, 'losing_touch_with_teenager'],
  [/\b(my (son|daughter|child|children|kids?)|parenting|bedtimes?)\b/i, 'worried_about_my_child'],
  [/\b(dementia|alzheimer\w*|caring for|carer|caregiver|looking after my)\b/i, 'caring_for_someone'],
  [/\b(my (mum|mom|mother|dad|father|parents|brother|sister|family|in-?laws?))\b/i, 'conflict_with_family'],
  [/\b(my (husband|wife|partner|boyfriend|girlfriend|relationship|marriage)|we (keep )?argu\w+)\b/i, 'worried_about_relationship'],
  [/\b(friends?|friendships?)\b/i, 'friendship_ending'],
  [/\b(lonely|loneliness|isolat\w+|no one to talk|nobody to talk|no friends)\b/i, 'feel_lonely'],
  [/\b(wedding|engaged|getting married)\b/i, 'getting_married_or_engaged'],
  [/\b(moved? (house|country|city|away)|new (city|country)|immigra\w+|homesick)\b/i, 'move_country_or_city'],
  [/\b(angry|anger|temper|rage|snap(ped|ping)?|irritab\w+|shout\w*)\b/i, 'anger_dont_know'],
  [/\b(adhd|autis\w+|neurodiver\w+|dyslexi\w+)\b/i, 'might_be_neurodivergent'],
  [/\b(drink(ing)?|alcohol|wine|beer)\b/i, 'drinking_more_than_id_like'],
  [/\b(gambl\w*|betting|porn|vap(e|ing)|smok(e|ing)|weed|cannabis|drugs?|addict\w*)\b/i, 'habit_to_break'],
  [/\b(scroll\w*|social media|my phone|screen ?time|gaming)\b/i, 'cant_stop_scrolling'],
  [/\b(bing(e|ing)|eating disorder|anorexi\w*|bulimi\w*|food|calories)\b/i, 'eating_hard_to_manage'],
  [/\b(my (body|weight|looks|appearance)|ugly)\b/i, 'body_image'],
  [/\b(menopaus\w*|perimenopaus\w*|pmdd|pms|my period|hormon\w*)\b/i, 'hormones_affecting_mood'],
  [/\b(chronic|pain|illness|diagnos\w*|cancer|diabet\w*|endometriosis|fibromyalgia)\b/i, 'long_term_illness_or_pain'],
  [/\b(health anxiety|worried about my health|symptoms)\b/i, 'health_worries'],
  [/\b(racis\w*|discriminat\w*|homophob\w*|transphob\w*|bull(y|ied|ying))\b/i, 'racism_or_discrimination'],
  [/\b(gay|lesbian|bisexual|trans|queer|gender|coming out|sexuality)\b/i, 'sexuality_or_gender'],
  [/\b(faith|church|mosque|temple|religio\w*|god)\b/i, 'faith_shift'],
  [/\b(trauma\w*|ptsd|flashbacks?|assault\w*|attacked|accident)\b/i, 'past_still_affects_me'],
  [/\b(childhood|growing up|when i was (a child|young|little))\b/i, 'childhood_still_affects'],
  [/\b(social anxiety|parties|meeting people|talking to people|presentations?|public speaking)\b/i, 'social_situations_anxious'],
  [/\b(procrastinat\w*|putting (it|things) off)\b/i, 'keep_putting_off'],
  [/\b(perfection\w*|not good enough|failure|worthless)\b/i, 'not_good_enough'],
  [/\b(confiden\w*|self[- ]esteem)\b/i, 'low_confidence'],
  [/\b(burn(t|ed)? ?out|burnout|exhaust\w*|drained|worn out)\b/i, 'burnt_out'],
  [/\b(overthink\w*|ruminat\w*|replay\w*|racing (mind|thoughts))\b/i, 'overthinking_everything'],
  [/\b(anxi\w*|worr(y|ied|ies|ying)|nervous|on edge)\b/i, 'on_edge_most_of_time'],
  [/\b(depress\w*|low mood|feeling low|hopeless|empty|no motivation|unmotivated)\b/i, 'everything_heavier'],
  [/\b(overwhelm\w*|too much|stress\w*)\b/i, 'feel_overwhelmed'],
  [/\b(decision|decide|choose between)\b/i, 'difficult_decision'],
];

/** The focus areas closest to some words, at most two. Words that may mean danger lead only to human help. */
export function focusIdsLike(text: string, max = 2): string[] {
  if (!text.trim()) return [];
  if (scanForCrisisLanguage(text).flagged) return ['thoughts_that_scare_me'];
  const found: string[] = [];
  for (const [words, id] of WORDS) if (found.length < max && words.test(text) && !found.includes(id)) found.push(id);
  return found;
}

/**
 * Everything someone told us they want help with, as focus areas: what they
 * chose, what they typed themselves, then what their notes are about.
 */
export function focusIdsForSuggestions(ids: string[], typed: string[], notes: Record<string, string> | null): string[] {
  const chosen = ids.filter((id) => id in FOCUS_TOPICS);
  const own = typed.flatMap((text) => focusIdsLike(text));
  const written = Object.values(notes ?? {}).flatMap((text) => focusIdsLike(text, 1));
  return [...new Set([...chosen, ...own, ...written])];
}
