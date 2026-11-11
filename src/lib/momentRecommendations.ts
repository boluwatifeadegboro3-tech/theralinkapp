import { LIBRARY_GUIDES } from '@/config/libraryGuides';

/**
 * Rules-based Moment -> Toolkit/Library recommendation
 * (THERALINK_MASTER_ROADMAP.md Phase 3, Priority 4). Replaces a purely
 * random pick over MomentReflection's static ACTION_POOLS with a keyword
 * match against what the person actually wrote in the new optional
 * "what might have triggered this?" field, when they wrote anything --
 * per the roadmap's own instruction, a small rules-based lookup, not an
 * AI-generated recommendation (no clinical-claims review needed for a
 * fixed, reviewable mapping).
 *
 * Deliberately conservative: only categories where an existing Library
 * guide's own title/summary already matches the pattern get a rule. A
 * trigger that matches nothing falls through to the existing random pool
 * untouched -- this never replaces or narrows what was already offered,
 * only sometimes adds a more specific option ahead of it.
 */

interface MomentRecommendation {
  /** A LIBRARY_GUIDES id. Both suggestions below are derived from it, so
   * the Toolkit suggestion and the Library suggestion for the same
   * trigger always point at the same underlying approach. */
  guideId: string;
  pattern: RegExp;
}

const RULES: MomentRecommendation[] = [
  { guideId: 'sleep', pattern: /\b(sleep|insomnia|awake|asleep)\b/i },
  { guideId: 'anxiety-body', pattern: /\b(panic|heart\s*racing|chest\s*tight|can'?t\s*breathe|breathless)\b/i },
  { guideId: 'burnout-rest', pattern: /\b(work|job|deadline|boss|exam|assignment|burnt\s*out|burnout|exhausted)\b/i },
  { guideId: 'self-compassion', pattern: /\b(useless|failure|hate\s*myself|stupid|not\s*good\s*enough|worthless)\b/i },
  { guideId: 'thinking-traps', pattern: /\b(overthinking|can'?t\s*stop\s*thinking|spiral(l)?ing\s*thoughts|looping|going\s*over\s*it)\b/i },
  { guideId: 'low-mood-action', pattern: /\b(no\s*energy|can'?t\s*get\s*up|no\s*motivation|unmotivated)\b/i },
  { guideId: 'defusion-values', pattern: /\b(trying\s*not\s*to\s*think|pushing\s*it\s*away|avoiding)\b/i },
  { guideId: 'big-emotions', pattern: /\b(overwhelmed|too\s*much|flooded|can'?t\s*cope)\b/i },
];

export interface RecommendedAction {
  key: string;
  to: string;
  /** Library guide content is English-only today (same as the rest of
   * libraryGuides.ts), so these are used as-is rather than run through a
   * per-moment i18n lookup the way the static pool's actions are. */
  rawLabel: string;
  isLibraryGuide?: boolean;
  guideTitle?: string;
}

/**
 * Returns 0-2 content-driven suggestions for the given trigger text: the
 * matching guide's own "try it" Toolkit action, then a link to the guide
 * itself in the Library. Both reuse content that already exists rather
 * than inventing new copy.
 */
export function getRecommendedActions(triggerText: string | undefined | null): RecommendedAction[] {
  const text = (triggerText ?? '').trim();
  if (!text) return [];
  const rule = RULES.find((r) => r.pattern.test(text));
  if (!rule) return [];
  const guide = LIBRARY_GUIDES.find((g) => g.id === rule.guideId);
  if (!guide) return [];

  const actions: RecommendedAction[] = [];
  if (guide.tryIt) {
    actions.push({
      key: `rec_tool_${guide.id}`,
      to: guide.tryIt.to,
      rawLabel: guide.tryIt.label,
    });
  }
  actions.push({
    key: `rec_library_${guide.id}`,
    to: `/library?guide=${guide.id}`,
    rawLabel: guide.title,
    isLibraryGuide: true,
    guideTitle: guide.title,
  });
  return actions;
}

/**
 * Reverse of the lookup above: a Toolkit `tool_type` (the same ids
 * saveToolEntry()/user_tool_entries.tool_type uses) to a relevant Moment,
 * so finishing a Toolkit exercise can nudge someone toward the Moment
 * flow built around the same underlying approach -- Moment -> Toolkit
 * already exists via getRecommendedActions above; this is Toolkit -> Moment.
 *
 * Reuses the exact same guideId grouping as RULES above rather than
 * inventing a second classification (e.g. RuminationTimer and WorryTree
 * both address the looping-thoughts pattern RULES' own thinking-traps rule
 * matches, so they pair with the Overthinking moment; TIPPSkillTool is the
 * big-emotions guide's own tryIt action, so it pairs with the Overwhelmed
 * moment the guide's pattern describes). Each `labelKey` is the Moment's
 * own `moments:grid.<labelKey>` tile key (MomentsGrid.tsx's own
 * `labelKey` field) -- unlike getRecommendedActions' Library-derived
 * `rawLabel` (genuinely English-only content), a Moment tile label is
 * translated into all 19 locales already, so this reuses the real key
 * rather than hardcoding the English tile text.
 *
 * Deliberately conservative, same as RULES: a tool_type with no clear,
 * defensible Moment pairing (e.g. FocusBlockScheduler's focus_block) is
 * left out entirely rather than guessed at.
 */
interface ToolkitMomentMapping {
  toolType: string;
  /** Documents which RULES guideId this pairing was derived from. */
  guideId: string;
  to: string;
  /** Key into moments:grid.<labelKey>, matching MomentsGrid.tsx's own tiles. */
  labelKey: string;
}

const TOOLKIT_MOMENT_MAP: ToolkitMomentMapping[] = [
  // Both live in the Toolkit's "overthinking" category and address the
  // same looping-thoughts pattern as RULES' thinking-traps rule.
  { toolType: 'rumination_timer', guideId: 'thinking-traps', to: '/moments/overthinking', labelKey: 'tileOverthinking' },
  { toolType: 'worry_tree', guideId: 'thinking-traps', to: '/moments/overthinking', labelKey: 'tileOverthinking' },
  // WorryTimeScheduler is the sleep guide's own tryIt action (?tool=worry-time).
  { toolType: 'worry_scheduler', guideId: 'sleep', to: '/moments/cant-sleep', labelKey: 'tileCantSleep' },
  // TIPPSkillTool is the big-emotions guide's own tryIt action (the "tipp"
  // special case in libraryGuides.ts' TOOL_ID_TO_GUIDE).
  { toolType: 'tipp_skill', guideId: 'big-emotions', to: '/moments/overwhelmed', labelKey: 'tileOverwhelmed' },
  // A DBT distress-tolerance skill for riding out a feeling at its peak --
  // the same territory as the big-emotions guide's own pattern.
  { toolType: 'urge_surfing', guideId: 'big-emotions', to: '/moments/overwhelmed', labelKey: 'tileOverwhelmed' },
];

export interface ToolkitMomentSuggestion {
  key: string;
  to: string;
  /** Key into moments:grid.<labelKey> -- translate with useTranslation('moments'). */
  labelKey: string;
}

/**
 * Returns the one Moment suggestion for a Toolkit `tool_type`, if this
 * conservative table has a defensible pairing for it, or undefined
 * otherwise -- parallel shape to getRecommendedActions above.
 */
export function getToolkitMomentSuggestion(toolType: string | undefined | null): ToolkitMomentSuggestion | undefined {
  const mapping = TOOLKIT_MOMENT_MAP.find((m) => m.toolType === toolType);
  if (!mapping) return undefined;
  return { key: `toolkit_moment_${mapping.toolType}`, to: mapping.to, labelKey: mapping.labelKey };
}
