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
