/** Narration explains an exercise; it must not finish the exercise itself. */
export function canAdvanceAfterNarration(kind?: string, durationSeconds?: number): boolean {
  return kind !== 'write' && kind !== 'choice' && kind !== 'breath' && !durationSeconds;
}

export function momentPracticeDuration(kind?: string, durationSeconds?: number): number {
  return durationSeconds ?? (kind === 'breath' ? 50 : 0);
}

export interface MomentFollowUp {
  key: string;
  rawLabel: string;
  rawBody: string;
  to?: string;
}

/** Specific, low-demand alternatives when the first exercise did not help. */
const FOLLOW_UPS: Record<string, MomentFollowUp> = {
  'fear-of-failure': { key: 'lowerStakes', rawLabel: 'Make this a trial, not a test', rawBody: 'Choose a reversible first step: a rough draft, a practice attempt, or asking one question. You do not need to commit to the whole task.' },
  'saying-no': { key: 'buyTime', rawLabel: 'Give yourself time before replying', rawBody: 'Try: “I need to check what I can manage. I will get back to you.” If saying no could put you at risk, seek support rather than confronting the person alone.' },
  'rest-guilt': { key: 'restWithoutProof', rawLabel: 'Try a short pause without earning it', rawBody: 'Set the list aside and sit comfortably for two minutes. You do not need to justify the pause or make it productive.' },
  'feeling-stuck': { key: 'smallerChoice', rawLabel: 'Choose between two small options', rawBody: 'Would it help more to rest or to ask for support? Pick what is manageable now; finding your whole direction can wait.' },
  'starting-again': { key: 'reduceBarrier', rawLabel: 'Change one thing that made it hard', rawBody: 'Make the next attempt shorter, ask someone to join you, or remove one obstacle. A setback does not require a harsher plan.' },
  'not-enough': { key: 'setAside', rawLabel: 'Let one non-urgent task wait', rawBody: 'Choose something that can safely wait. Meeting basic needs and caring for yourself count, even if the list is unfinished.' },
  'disappointing-people': { key: 'honestLimit', rawLabel: 'Name one honest limit', rawBody: 'Try: “I care about this, and this is what I can manage.” You can acknowledge their feelings without promising more than you can give.' },
  'all-or-nothing': { key: 'partialVersion', rawLabel: 'Try the smallest useful version', rawBody: 'Write one rough line, do one part, or pause without abandoning the plan. Ask what would be useful rather than perfect.' },
  'too-hard-on-yourself': { key: 'neutralWords', rawLabel: 'Use fair words if kind words feel too hard', rawBody: 'Try: “This is difficult. I made a mistake or faced a limit. I can decide what to do next without insulting myself.”' },
  'overthinking-exhaustion': { key: 'attentionRest', rawLabel: 'Rest your attention on one ordinary thing', rawBody: 'Notice a familiar object, the view from a window, or a quiet sound. You do not need to answer the thought right now.' },
  'control-everything': { key: 'influenceNotControl', rawLabel: 'Separate your action from the outcome', rawBody: 'You can choose how you prepare or communicate. Other people’s decisions are not yours to guarantee. Choose one useful action and pause the checking.' },
  'asking-for-help': { key: 'specificRequest', rawLabel: 'Ask for one specific kind of help', rawBody: 'Try: “Could you listen for ten minutes?” or “Could you help me decide the first step?” Choose someone safe; if they are unavailable, that is not a judgment of your needs.' },
  'life-figured-out': { key: 'ownTimeline', rawLabel: 'Bring the question back to this week', rawBody: 'What would support your wellbeing this week? One conversation, some rest, or exploring one option is enough to consider for now.' },
  ashamed: { key: 'fairAccount', rawLabel: 'Separate what happened from who you are', rawBody: 'Describe the facts without labels like “worthless”. If a repair is needed, choose one safe repair. If you were mistreated, the shame does not mean it was your fault.' },
  heartbreak: { key: 'readBreakup', rawLabel: 'Read: the first weeks after a breakup', rawBody: 'A short read on why the end of a relationship can feel physical, and what tends to help in the weeks after.', to: '/library/why-breakups-hurt' },
  'message-my-ex': { key: 'readNoContact', rawLabel: 'Read: wanting to text your ex', rawBody: 'Why the urge is so strong, and a gentle plan for the moments it comes back.', to: '/library/wanting-to-text-your-ex' },
  'thinking-about-them': { key: 'readStopThinking', rawLabel: "Read: when you can't stop thinking about someone", rawBody: 'Why the mind goes on, and how to let it have a little less room.', to: '/library/how-to-stop-thinking-about-someone' },
  tearful: { key: 'comfortNow', rawLabel: 'Choose comfort, not an explanation', rawBody: 'Find a comfortable place and let your breathing be natural. You can ask someone safe to stay with you without needing to explain the tears.' },
  dreading: { key: 'prepareOnePart', rawLabel: 'Prepare one part, then stop rehearsing', rawBody: 'Write one question, gather what you need, or ask for support. You do not have to predict every possible outcome.' },
  guilty: { key: 'checkResponsibility', rawLabel: 'Check what is actually yours to repair', rawBody: 'If you caused harm, choose a proportionate repair. If the guilt is about a reasonable boundary or unmet expectations, you can keep the boundary without punishing yourself.' },
};

export function getMomentFollowUps(momentId: string, outcome?: 'better' | 'same' | 'worse'): MomentFollowUp[] | undefined {
  if (outcome === 'worse') return [{ key: 'stopAndSupport', rawLabel: 'Stop this exercise and choose support', rawBody: 'You do not need to keep trying this exercise. Return to a comfortable position or environment if possible. Ask someone you trust or your therapist for support; if you feel unsafe or have concerning physical symptoms, seek urgent human or medical help.', to: '/get-help' }];
  const specific = FOLLOW_UPS[momentId];
  if (!specific) return undefined;
  return [specific, {
    key: 'talkToThera', rawLabel: 'Talk to Thera',
    rawBody: 'Explore what is still difficult with Thera, the AI support companion. You can also contact someone you trust or your therapist.',
    to: `/thera?from=moment_${momentId}`,
  }];
}

const WRITING_IDS: Record<string, string> = {
  fear_of_failure_step: 'fear-of-failure', saying_no_words: 'saying-no', rest_guilt_permission: 'rest-guilt',
  feeling_stuck_step: 'feeling-stuck', starting_again_plan: 'starting-again', not_enough_done_list: 'not-enough',
  disappointing_people_check: 'disappointing-people', all_or_nothing_middle: 'all-or-nothing', self_kindness_reply: 'too-hard-on-yourself',
  overthinking_rest: 'overthinking-exhaustion', control_circle: 'control-everything', ask_for_help_words: 'asking-for-help',
  life_figured_out_values: 'life-figured-out', faraway_anchors: 'faraway', grief_letter: 'grief', spiralling_check: 'spiralling',
  heartbreak_kind_thing: 'heartbreak', ex_unsent_message: 'message-my-ex', ex_whole_picture: 'thinking-about-them', jealous_wish: 'jealous', homesick_connection: 'homesick', exam_nerves_focus: 'exam-nerves', after_argument_step: 'after-argument',
  lonely_letter: 'lonely', bad_dream_note: 'bad-dream', waiting_for_news: 'waiting-for-news', switch_off_work: 'switch-off-work', no_reply: 'no-reply', about_to_snap: 'about-to-snap', numb_write: 'numb', panicky_write: 'panicky',
};
const MOMENT_IDS = ['spiralling', 'overwhelmed', 'ground', 'faraway', 'anger', 'grief', 'cant_sleep', 'numb', 'anxious', 'overthinking', 'low', 'lonely', 'panicky', 'racing_heart', 'restless', 'self_doubt', 'sensory_overload', ...Object.keys(FOLLOW_UPS)];

/** Saved Moment work must never fall through to a non-existent Toolkit tool. */
export function getSavedMomentDestination(toolType: string): { id: string; route: string } | undefined {
  const genericId = toolType.startsWith('moment_') ? toolType.slice(7) : undefined;
  const id = WRITING_IDS[toolType] ?? (genericId && MOMENT_IDS.includes(genericId) ? genericId : undefined);
  return id ? { id, route: `/moments/${id.replace(/_/g, '-')}` } : undefined;
}
/**
 * Time away from the screen does not count as practice. While the page is
 * hidden, shift the clock's start forward by the hidden duration so a timed
 * exercise resumes where it was instead of finishing in the background.
 */
export function holdClockWhileHidden(start: { current: number | null }, now: () => number): () => void {
  let hiddenAt: number | null = null;
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') hiddenAt = now();
    else if (hiddenAt !== null) {
      if (start.current !== null) start.current += now() - hiddenAt;
      hiddenAt = null;
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  return () => document.removeEventListener('visibilitychange', onVisibility);
}
