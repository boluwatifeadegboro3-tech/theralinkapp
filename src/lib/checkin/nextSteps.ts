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
  } = signals;

  const text = `${openingText} ${oneSentence}`.toLowerCase();
  const lc = lifeContext.join(' ').toLowerCase();
  const zones = new Set(bodyZones);
  const themeSet = new Set(themes);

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
      },
      {
        id: 'journal_fallback',
        when: 'Today',
        title: 'A short journal note',
        detail: 'Put a few words to what is on your mind.',
        cta: 'Open journal',
        route: '/journal/new',
        tool: 'journal',
      },
    );
  }

  // Dedup by id, keep first 3, prefer one "Right now" first.
  const seen = new Set<string>();
  const ordered = candidates.filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));
  ordered.sort((a, b) => {
    const rank = (w: StepWhen) => (w === 'Right now' ? 0 : w === 'Today' ? 1 : 2);
    return rank(a.when) - rank(b.when);
  });

  return { theme, steps: ordered.slice(0, 3) };
}
