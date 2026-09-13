// Rule-based next-step generator for check ins.
// Pure function — given the check in signals, returns 2-3 candidate actions.
// AI personalization (separate edge function) rewrites the copy using the
// user's own words; routes and tools stay deterministic.

export type CheckInTone = 'anxious' | 'low' | 'angry' | 'tired' | 'positive' | 'mixed';

export interface CheckInSignals {
  moodInt: number | null;
  stressInt: number | null;
  bodyZones: string[];
  moodWords: string[];
  themes: string[];
  tone: CheckInTone;
  openingText: string;
  oneSentence: string;
  lifeContext: string[];
  /** What the person said would help today (canonical English HELP_OPTIONS values, comma-joined) — the clearest stated preference signal the check-in collects. */
  wouldHelp?: string | null;
  /** Category id -> 1-5 severity, from the functioning-impact step. */
  functioningAnswers?: Record<string, number>;
  /** Canonical English COPING_OPTIONS values already chosen. */
  copingAnswers?: string[];
  duration?: string | null;
  manageability?: string | null;
  /** Canonical English context-tag values (what's on their mind / what's going well). */
  contextTags?: string[];
  /** Recurring mood words across recent check-ins (see patternAnalysis.analyzePatterns). */
  recurringMoodWords?: string[];
  /** Candidate ids (see NextStep.id) the user has previously marked helpful/unhelpful via action_completions.found_helpful, keyed by the stable rule-engine id (source_id), never by the AI-personalized title. */
  recentHelpful?: string[];
  recentUnhelpful?: string[];
}

export type StepWhen = 'Right now' | 'Today' | 'Tonight' | 'When you are ready';

export interface NextStep {
  id: string;
  when: StepWhen;
  title: string;     // short verb-led title (rule default; AI may rewrite)
  detail: string;    // one personalized sentence (rule default; AI rewrites)
  cta: string;       // button label
  route: string;     // app route
  tool: 'breathe' | 'ground' | 'moment' | 'journal' | 'thera' | 'skill' | 'reflect' | 'real_life';
  /** Rough minutes to complete — deterministic, never AI-authored (see personalize-checkin-next-steps). Absent for open-ended steps like talking to Thera. */
  durationMin?: number;
  /** The concern from this check-in that this action supports. */
  concern?: string;
}

export interface NextStepsPlan {
  theme: string;
  steps: NextStep[];          // 2-3 items
  primaryCheckInId?: string;
}

const has = (text: string, terms: string[]) => {
  const t = text.toLowerCase();
  return terms.some((k) => t.includes(k));
};

export function buildNextStepsPlan(signals: CheckInSignals): NextStepsPlan {
  const {
    moodInt, stressInt, bodyZones, themes, tone,
    openingText, oneSentence, lifeContext,
    wouldHelp, functioningAnswers, duration, manageability,
    contextTags, recentHelpful, recentUnhelpful,
  } = signals;

  const text = `${openingText} ${oneSentence}`.toLowerCase();
  // Context tags are categorical (e.g. 'Relationships', 'Work or study'),
  // not free text, but folding them into the same lifeContext keyword
  // bucket lets the existing has(lc, [...]) checks below pick them up for
  // free — 'Relationships' already contains the substring 'relationship'.
  const lc = [...lifeContext, ...(contextTags ?? [])].join(' ').toLowerCase();
  const zones = new Set(bodyZones);
  const themeSet = new Set(themes);
  const functioningLow = (areaId: string) => (functioningAnswers?.[areaId] ?? 5) <= 2;

  const candidates: NextStep[] = [];
  let theme = 'A moment for you';

  // 1. High stress / body tension → breathing reset right now.
  if (
    (stressInt != null && stressInt >= 7) ||
    zones.has('throat_chest') || zones.has('shoulders')
  ) {
    theme = 'Settle the body first';
    candidates.push({
      id: 'breathe_now',
      when: 'Right now',
      title: 'Two minutes of slow breathing',
      detail: 'Your body is holding tension. A short reset can soften the next hour.',
      cta: 'Start breathing',
      route: '/emergency-calm?start=breathing',
      tool: 'breathe',
      durationMin: 2,
    });
  }

  // 2. Spiralling / overthinking.
  if (themeSet.has('worry') || themeSet.has('overthinking') || has(text, ['spiral', 'overthink', 'rumin', 'cant stop thinking'])) {
    theme = theme === 'A moment for you' ? 'Step out of the loop' : theme;
    candidates.push({
      id: 'spiral_tool',
      when: 'Right now',
      title: 'Step out of the spiral',
      detail: 'Name the loop, then take one small action to break it.',
      cta: 'Open the tool',
      route: '/moments/spiralling',
      tool: 'moment',
      durationMin: 3,
    });
  }

  // 3. Anger / frustration.
  if (tone === 'angry' || themeSet.has('frustration')) {
    theme = 'Let the heat move through';
    candidates.push({
      id: 'cold_reset',
      when: 'Right now',
      title: 'A cold reset',
      detail: 'A 30 second cold splash can take the edge off before you act.',
      cta: 'Try cold reset',
      route: '/tools/cold-reset',
      tool: 'moment',
      durationMin: 1,
    });
  }

  // 4. Grief / loss.
  if (
    has(text, ['grief', 'loss', 'miss them', 'died', 'passed', 'gone']) ||
    has(lc, ['grief', 'loss', 'bereave'])
  ) {
    theme = 'Holding the weight gently';
    candidates.push({
      id: 'grief_moment',
      when: 'Today',
      title: 'A grief moment',
      detail: 'A quiet ritual for what you are carrying. no fixing required.',
      cta: 'Open grief moment',
      route: '/moments/grief',
      tool: 'moment',
      durationMin: 5,
    });
  }

  // 5. Numb / disconnected.
  if (has(text, ['numb', 'disconnect', 'far away', 'not here', 'autopilot'])) {
    theme = 'Come back to here';
    candidates.push({
      id: 'far_away',
      when: 'Right now',
      title: 'Come back to here',
      detail: 'A short grounding sequence to bring you into the room again.',
      cta: 'Open grounding',
      route: '/moments/faraway',
      tool: 'ground',
      durationMin: 2,
    });
  }

  // 6. Low mood / heaviness.
  if ((moodInt != null && moodInt <= 4) || tone === 'low' || themeSet.has('heaviness')) {
    if (candidates.length < 2) {
      theme = theme === 'A moment for you' ? 'A softer pace today' : theme;
      candidates.push({
        id: 'ground_now',
        when: 'Right now',
        title: 'A grounding moment',
        detail: 'Three slow breaths and a soft sensory anchor to ease the weight.',
        cta: 'Ground for a minute',
        route: '/moments/ground',
        tool: 'ground',
        durationMin: 2,
      });
    }
    candidates.push({
      id: 'journal_heavy',
      when: 'Today',
      title: 'Write what is heaviest',
      detail: 'Put words to it. Even a few lines can lift some of the pressure.',
      cta: 'Open journal',
      route: '/journal/new',
      tool: 'journal',
      durationMin: 4,
    });
  }

  // 7. Tired / depleted.
  if (tone === 'tired' || themeSet.has('depletion')) {
    theme = 'Restoring some capacity';
    if (candidates.length < 3) {
      candidates.push({
        id: 'evening_ritual',
        when: 'Tonight',
        title: 'A short evening ritual',
        detail: 'Close the day softly so tomorrow has somewhere to land.',
        cta: 'Open evening ritual',
        route: '/ritual/evening',
        tool: 'reflect',
        durationMin: 5,
      });
    }
  }

  // 8. Positive / capacity → capture the win.
  if (tone === 'positive' || ((moodInt ?? 5) >= 7 && (stressInt ?? 5) <= 4)) {
    theme = 'Holding onto what is working';
    candidates.push({
      id: 'capture_win',
      when: 'Today',
      title: 'Capture what is working',
      detail: 'Note what helped today so you can come back to it on harder days.',
      cta: 'Write a short note',
      route: '/journal/new',
      tool: 'journal',
      durationMin: 3,
    });
  }

  // 9. Long opening text or rich content → suggest Thera handoff.
  const longEnough = (openingText.trim().length + oneSentence.trim().length) >= 80;
  if (longEnough) {
    candidates.push({
      id: 'talk_to_thera',
      when: 'When you are ready',
      title: 'Talk it through with Thera',
      detail: 'I have everything you just shared. We can keep going from here.',
      cta: 'Open Thera',
      route: '/thera',
      tool: 'thera',
    });
  }

  // Fallback orientation pool when no specific signals.
  if (candidates.length === 0) {
    candidates.push(
      {
        id: 'ground_fallback',
        when: 'Right now',
        title: 'One minute to settle',
        detail: 'A short grounding moment is a good place to start.',
        cta: 'Ground for a minute',
        route: '/moments/ground',
        tool: 'ground',
        durationMin: 1,
      },
      {
        id: 'journal_fallback',
        when: 'Today',
        title: 'A short journal note',
        detail: 'Put a few words to what is on your mind.',
        cta: 'Open journal',
        route: '/journal/new',
        tool: 'journal',
        durationMin: 3,
      },
    );
  }

  // 10. Explicit stated preference ("what would help today") and functioning
  // impact — these don't replace the signal-based candidates above, they add
  // a fitting option when nothing already offered one, and get a priority
  // boost below regardless. Coping answers are intentionally NOT branched on
  // here (see COPING_OPTIONS' own comment in constants.ts: substance use and
  // every other coping answer is shown plainly, never risk- or
  // recommendation-triggering by mention alone).
  const wouldHelpLower = (wouldHelp ?? '').toLowerCase();
  const prefersCalm = wouldHelpLower.includes('calm me down');
  const prefersThinking = wouldHelpLower.includes('thinking it through');
  const prefersConnection = wouldHelpLower.includes('feel less alone');
  const prefersRest = wouldHelpLower.includes('rest, nothing demanding');
  const hasId = (id: string) => candidates.some((c) => c.id === id);

  if (prefersCalm && !hasId('breathe_now') && !hasId('ground_now')) {
    candidates.push({
      id: 'ground_now', when: 'Right now', title: 'A grounding moment',
      detail: 'You said something to calm you down would help — a few slow breaths is a good place to start.',
      cta: 'Ground for a minute', route: '/moments/ground', tool: 'ground', durationMin: 2,
    });
  }
  if (prefersThinking && !hasId('spiral_tool') && !hasId('journal_heavy')) {
    candidates.push({
      id: 'journal_heavy', when: 'Today', title: 'Think it through on paper',
      detail: 'You said you wanted help thinking it through — writing it out can untangle it.',
      cta: 'Open journal', route: '/journal/new', tool: 'journal', durationMin: 4,
    });
  }
  if ((prefersConnection || functioningLow('social_activity') || duration === 'Longer than that') && !hasId('talk_to_thera') && (openingText.trim() || oneSentence.trim())) {
    candidates.push({
      id: 'talk_to_thera', when: 'When you are ready', title: 'Talk it through with Thera',
      detail: 'I have everything you just shared. We can keep going from here.',
      cta: 'Open Thera', route: '/thera', tool: 'thera',
    });
  }
  if ((prefersRest || functioningLow('self_care')) && !hasId('evening_ritual')) {
    candidates.push({
      id: 'evening_ritual', when: 'Tonight', title: 'Give yourself permission to rest',
      detail: 'Rest counts as doing something about it — a gentle close to the day.',
      cta: 'Open evening ritual', route: '/ritual/evening', tool: 'reflect', durationMin: 5,
    });
  }
  // "Not manageable" is the clearest available signal that something
  // immediate is called for, even when mood/stress alone didn't already
  // surface a "Right now" candidate.
  const notManageable = manageability === 'Not manageable' || manageability === 'Hard to manage';
  if (notManageable && !candidates.some((c) => c.when === 'Right now')) {
    candidates.push({
      id: 'ground_now', when: 'Right now', title: 'A grounding moment',
      detail: 'This has been hard to manage — a short grounding moment is a place to start.',
      cta: 'Ground for a minute', route: '/moments/ground', tool: 'ground', durationMin: 2,
    });
  }

  // Candidate ids that match a stated or implied preference get bumped up in
  // the final ordering below, on top of the "Right now" first rule.
  const preferredIds = new Set<string>();
  if (prefersCalm) { preferredIds.add('breathe_now'); preferredIds.add('ground_now'); preferredIds.add('far_away'); }
  if (prefersThinking) { preferredIds.add('spiral_tool'); preferredIds.add('journal_heavy'); }
  if (prefersConnection) preferredIds.add('talk_to_thera');
  if (prefersRest) preferredIds.add('evening_ritual');
  if (notManageable) preferredIds.add('ground_now');

  // Dedup by id, keep first 3. Primary order is still "Right now" first;
  // within the same "when" band, a stated/implied preference match or a
  // history of this user finding the step helpful moves it earlier, and a
  // step they've previously found unhelpful moves later — never excluded
  // outright, since a rough day can still call for something that didn't
  // help last time.
  const seen = new Set<string>();
  const ordered = candidates.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  const recentHelpfulSet = new Set(recentHelpful ?? []);
  const recentUnhelpfulSet = new Set(recentUnhelpful ?? []);
  const score = (c: NextStep) => {
    const rank = (w: StepWhen) => (w === 'Right now' ? 0 : w === 'Today' ? 1 : 2);
    let s = rank(c.when) * 10;
    if (preferredIds.has(c.id)) s -= 3;
    if (recentHelpfulSet.has(c.id)) s -= 2;
    if (recentUnhelpfulSet.has(c.id)) s += 2;
    return s;
  };
  ordered.sort((a, b) => score(a) - score(b));

  return { theme, steps: ordered.slice(0, 3) };
}
