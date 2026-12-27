// Rule-based next-step generator for check ins.
// Given the check in signals plus a translate function, returns 2-3
// candidate actions in the app's current language. AI personalization
// (separate edge function) rewrites the copy using the user's own words;
// routes and tools stay deterministic.

import type { TFunction } from 'i18next';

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
  /** Whether the check-in's overall signal reads as distressed (see distressSignal()). Defaults to true (show the generic fallback pool) when not provided, so an "okay" check-in that matched none of the specific rules below gets no coping/action step at all instead of a generic one — being okay isn't a problem to fix. */
  distressed?: boolean;
}

export type StepWhen = 'Right now' | 'Today' | 'Tonight' | 'When you are ready';

const WHEN_KEYS: Record<StepWhen, string> = {
  'Right now': 'rightNow',
  'Today': 'today',
  'Tonight': 'tonight',
  'When you are ready': 'whenReady',
};

/** `when` is a fixed internal enum (see personalize-checkin-next-steps, which never translates it) — always resolve it to display text at render time, never persist the translated string. */
export function whenLabel(t: TFunction, when: StepWhen): string {
  return t(`dashboard:checkInFlow.result.when.${WHEN_KEYS[when]}`);
}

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

export function buildNextStepsPlan(signals: CheckInSignals, t: TFunction): NextStepsPlan {
  const {
    moodInt, stressInt, bodyZones, themes, tone,
    openingText, oneSentence, lifeContext,
    wouldHelp, functioningAnswers, duration, manageability,
    contextTags, recentHelpful, recentUnhelpful, distressed,
  } = signals;

  const c = (key: string) => t(`dashboard:checkInFlow.nextSteps.candidates.${key}`);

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
  // Tracked as an internal key and only translated once, at the return
  // statement below — never compared against translated text.
  let themeKey = 'default';

  // 1. High stress, worry or named body tension → breathing reset right now.
  if (
    (stressInt != null && stressInt >= 7) ||
    tone === 'anxious' || zones.has('throat_chest') || zones.has('shoulders')
  ) {
    themeKey = 'settleBody';
    candidates.push({
      id: 'breathe_now',
      when: 'Right now',
      title: c('breathe_now.title'),
      detail: c('breathe_now.detail'),
      cta: c('breathe_now.cta'),
      route: '/emergency-calm?start=breathing',
      tool: 'breathe',
      durationMin: 2,
    });
  }

  // 2. Spiralling / overthinking.
  if (themeSet.has('worry') || themeSet.has('overthinking') || has(text, ['spiral', 'overthink', 'rumin', 'cant stop thinking'])) {
    themeKey = themeKey === 'default' ? 'stepOutOfLoop' : themeKey;
    candidates.push({
      id: 'spiral_tool',
      when: 'Right now',
      title: c('spiral_tool.title'),
      detail: c('spiral_tool.detail'),
      cta: c('spiral_tool.cta'),
      route: '/moments/spiralling',
      tool: 'moment',
      durationMin: 3,
    });
  }

  // 3. Anger / frustration.
  if (tone === 'angry' || themeSet.has('frustration')) {
    themeKey = 'letHeatMove';
    candidates.push({
      id: 'cold_reset',
      when: 'Right now',
      title: c('cold_reset.title'),
      detail: c('cold_reset.detail'),
      cta: c('cold_reset.cta'),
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
    themeKey = 'holdingWeight';
    candidates.push({
      id: 'grief_moment',
      when: 'Today',
      title: c('grief_moment.title'),
      detail: c('grief_moment.detail'),
      cta: c('grief_moment.cta'),
      route: '/moments/grief',
      tool: 'moment',
      durationMin: 5,
    });
  }

  // 5. Numb / disconnected.
  if (has(text, ['numb', 'disconnect', 'far away', 'not here', 'autopilot'])) {
    themeKey = 'comeBackHere';
    candidates.push({
      id: 'far_away',
      when: 'Right now',
      title: c('far_away.title'),
      detail: c('far_away.detail'),
      cta: c('far_away.cta'),
      route: '/moments/faraway',
      tool: 'ground',
      durationMin: 2,
    });
  }

  // 6. Low mood / heaviness.
  if ((moodInt != null && moodInt <= 4) || tone === 'low' || themeSet.has('heaviness')) {
    if (candidates.length < 2) {
      themeKey = themeKey === 'default' ? 'softerPace' : themeKey;
      candidates.push({
        id: 'ground_now',
        when: 'Right now',
        title: c('ground_now.title'),
        detail: c('ground_now.detail'),
        cta: c('ground_now.cta'),
        route: '/moments/ground',
        tool: 'ground',
        durationMin: 2,
      });
    }
    candidates.push({
      id: 'journal_heavy',
      when: 'Today',
      title: c('journal_heavy.title'),
      detail: c('journal_heavy.detail'),
      cta: c('journal_heavy.cta'),
      route: '/journal/new',
      tool: 'journal',
      durationMin: 4,
    });
  }

  // 7. Tired / depleted.
  if (tone === 'tired' || themeSet.has('depletion')) {
    themeKey = 'restoringCapacity';
    if (candidates.length < 3) {
      candidates.push({
        id: 'evening_ritual',
        when: 'Tonight',
        title: c('evening_ritual.title'),
        detail: c('evening_ritual.detail'),
        cta: c('evening_ritual.cta'),
        route: '/ritual/evening',
        tool: 'reflect',
        durationMin: 5,
      });
    }
  }

  // 8. Positive / capacity → capture the win.
  if (tone === 'positive' || ((moodInt ?? 5) >= 7 && (stressInt ?? 5) <= 4)) {
    themeKey = 'holdingOnToWorking';
    candidates.push({
      id: 'capture_win',
      when: 'Today',
      title: c('capture_win.title'),
      detail: c('capture_win.detail'),
      cta: c('capture_win.cta'),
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
      title: c('talk_to_thera.title'),
      detail: c('talk_to_thera.detail'),
      cta: c('talk_to_thera.cta'),
      route: '/thera',
      tool: 'thera',
    });
  }

  // Fallback orientation pool when no specific signals fired. Only offered
  // when the overall check-in reads as distressed — an "okay" check-in that
  // happens to match none of the rules above is genuinely okay, not a
  // problem needing a coping step, and should fall through to an empty plan.
  if (candidates.length === 0 && distressed !== false) {
    candidates.push(
      {
        id: 'ground_fallback',
        when: 'Right now',
        title: c('ground_fallback.title'),
        detail: c('ground_fallback.detail'),
        cta: c('ground_fallback.cta'),
        route: '/moments/ground',
        tool: 'ground',
        durationMin: 1,
      },
      {
        id: 'journal_fallback',
        when: 'Today',
        title: c('journal_fallback.title'),
        detail: c('journal_fallback.detail'),
        cta: c('journal_fallback.cta'),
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
  const hasId = (id: string) => candidates.some((cand) => cand.id === id);

  if (prefersCalm && !hasId('breathe_now') && !hasId('ground_now')) {
    candidates.push({
      id: 'ground_now', when: 'Right now', title: c('ground_now.title'),
      detail: c('ground_now.detailPrefersCalm'),
      cta: c('ground_now.cta'), route: '/moments/ground', tool: 'ground', durationMin: 2,
    });
  }
  if (prefersThinking && !hasId('spiral_tool') && !hasId('journal_heavy')) {
    candidates.push({
      id: 'journal_heavy', when: 'Today', title: c('journal_heavy.titlePrefersThinking'),
      detail: c('journal_heavy.detailPrefersThinking'),
      cta: c('journal_heavy.cta'), route: '/journal/new', tool: 'journal', durationMin: 4,
    });
  }
  if ((prefersConnection || functioningLow('social_activity') || duration === 'Longer than that') && !hasId('talk_to_thera') && (openingText.trim() || oneSentence.trim())) {
    candidates.push({
      id: 'talk_to_thera', when: 'When you are ready', title: c('talk_to_thera.title'),
      detail: c('talk_to_thera.detail'),
      cta: c('talk_to_thera.cta'), route: '/thera', tool: 'thera',
    });
  }
  if ((prefersRest || functioningLow('self_care')) && !hasId('evening_ritual')) {
    candidates.push({
      id: 'evening_ritual', when: 'Tonight', title: c('evening_ritual.titlePrefersRest'),
      detail: c('evening_ritual.detailPrefersRest'),
      cta: c('evening_ritual.cta'), route: '/ritual/evening', tool: 'reflect', durationMin: 5,
    });
  }
  // "Not manageable" is the clearest available signal that something
  // immediate is called for, even when mood/stress alone didn't already
  // surface a "Right now" candidate.
  const notManageable = manageability === 'Not manageable' || manageability === 'Hard to manage';
  if (notManageable && !candidates.some((cand) => cand.when === 'Right now')) {
    candidates.push({
      id: 'ground_now', when: 'Right now', title: c('ground_now.title'),
      detail: c('ground_now.detailNotManageable'),
      cta: c('ground_now.cta'), route: '/moments/ground', tool: 'ground', durationMin: 2,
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
  const ordered = candidates.filter((step) => (seen.has(step.id) ? false : (seen.add(step.id), true)));
  const recentHelpfulSet = new Set(recentHelpful ?? []);
  const recentUnhelpfulSet = new Set(recentUnhelpful ?? []);
  const score = (step: NextStep) => {
    const rank = (w: StepWhen) => (w === 'Right now' ? 0 : w === 'Today' ? 1 : 2);
    let s = rank(step.when) * 10;
    if (preferredIds.has(step.id)) s -= 3;
    if (recentHelpfulSet.has(step.id)) s -= 2;
    if (recentUnhelpfulSet.has(step.id)) s += 2;
    return s;
  };
  ordered.sort((a, b) => score(a) - score(b));

  // Preserve what was actually said on every destination, including fallback plans.
  const ownContext = [openingText.trim(), oneSentence.trim()].filter(Boolean).join('\n');
  for (const step of ordered) {
    if (!ownContext) continue;
    const url = new URL(step.route, 'https://theralinkapp.me');
    if (step.tool === 'journal') url.searchParams.set('prompt', `What would help with this today? ${ownContext.slice(0, 1000)}`);
    if (step.tool === 'thera') url.searchParams.set('ref', ownContext.slice(0, 2000));
    if (step.id === 'capture_win') url.searchParams.set('prompt', `What felt good or steady, and what would you like to remember? ${ownContext.slice(0, 1000)}`);
    step.route = `${url.pathname}${url.search}`;
  }

  return { theme: t(`dashboard:checkInFlow.nextSteps.themes.${themeKey}`), steps: ordered.slice(0, 3) };
}
