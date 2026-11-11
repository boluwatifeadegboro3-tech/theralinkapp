# Mental-health content landscape and long-term roadmap

Scope note: this is a content-coverage analysis, not a clinical determination.
It identifies where the product's own stated taxonomy of what users say they're
carrying (the onboarding focus-area list) has no matching self-help content,
and separates what's safe to add now — conservative psychoeducation in the
same style as the 16 existing Library guides, with the same disclaimers —
from what needs a qualified mental-health professional's review before this
product authors anything about it. It does not invent a generic DSM-style
gap list; every gap below is grounded in a real, already-live onboarding
item from `src/lib/lifeExperiences.ts`, cross-referenced against the 16
Library guides (`src/config/libraryGuides.ts`), 13 Moments
(`src/components/dashboard/MomentsGrid.tsx`), and ~49 Toolkit exercises
(`src/lib/toolkitTools.ts`).

This complements `docs/audit/CLAIMS_EVIDENCE_MATRIX.md`,
`CONTRADICTIONS_AND_RISKS.md`, `REMEDIATION_PLAN.md` and
`FOUNDER_ACTIONS.md`, which already cover trust-page claims, security,
consent and legal exposure in detail. Nothing here duplicates that work —
the roadmap section at the end references it rather than repeating it.

## Method

`lifeExperiences.ts` groups 101 plain-language onboarding items into 9
themed groups (`LIFE_EXPERIENCE_GROUPS`). For each group, I checked whether
any item in it is reachable from: a Moment's `focusAffinity`, a Library
guide's topic, or a Toolkit exercise's evident purpose. A group is marked
**covered** if its central items map to real content, **partial** if only
some items do, and **gap** if the group (or a clearly distinct cluster
inside it) has no matching content at all.

## Coverage by onboarding group

| Group | Items | Status | Detail |
|---|---|---|---|
| `daily_life_and_self` | 15 | Covered, with one gap | Overthinking, overwhelm, numbness, burnout, sleep all have a Moment and/or guide. **Gap:** `anger_dont_know` has a Moment (`Anger.tsx`) but no Library guide — a therapist-adjacent explanation of anger as a secondary emotion is a natural, low-risk addition. |
| `relationships` | 13 | Partial | One guide exists (`attachment-relationships`), plus `healthy-boundaries`. Both are general. **Gap:** nothing specifically addresses `breakup_or_divorce` or `struggling_to_trust`/`someone_let_me_down` (trust after being let down) — two of the most common reasons someone would open this group. |
| `loss_and_change` | — | Partial | `grief-process` guide + Grieving Moment cover bereavement well. `major_change_affected_me` etc. are now covered by the new `life-transitions` guide. **Gap:** `a_diagnosis` (coping with a new health diagnosis, one's own or a loved one's) has no guide — distinct from grief, and distinct enough from general life-transitions framing to warrant its own entry. |
| `identity_and_meaning` | — | Gap | `FarAway.tsx`'s `focusAffinity` loosely includes `sexuality_or_gender`, but there is no Library content on identity, meaning, or "who am I" questions. This is the thinnest-served group. |
| `work_and_money` | — | Gap | `burnout-rest` touches overload at work; nothing addresses financial stress specifically, which is a materially different source of chronic anxiety with its own practical (not just emotional) dimension. |
| `trauma_and_past` | — | Covered | `specific_event_unhealed`/`childhood_still_affects` map to the Ground Moment and the new `trauma-informed-support` guide. This group moved from a real gap to covered this session. |
| `parenthood` | 8 | Gap | `new_baby` and `caring_for_someone` only reach the Overwhelmed Moment's `focusAffinity` — a generic catch-all, not parenting-specific. The other 6 items (`losing_touch_with_teenager`, `parenting_through_healing`, `co_parenting_hard`, `worried_about_my_child`, `feel_like_failing_parent`, `no_time_for_myself`) map to nothing. Eight dedicated onboarding items with zero dedicated content is the single largest content gap found. |
| `big_life_moments` | — | Covered | The new `life-transitions` guide (Bridges' transition model) directly addresses this entire cluster — recently closed, no further gap. |
| `hidden_struggles` | 9 | Partial, one item flagged separately | `self-compassion` touches shame generally. Most of this cluster (`keeping_to_myself`, `havent_told_anyone`, `carrying_a_secret`, `ashamed_of_something`, `pretending_im_fine`, `scared_to_be_judged`) is really one theme — shame and secrecy about what you're carrying — and would benefit from a single dedicated guide. **`thoughts_that_scare_me` is handled separately below, not folded into that guide** — it sits closer to intrusive-thought/OCD-spectrum territory than to shame, and self-help content here carries real risk of doing the wrong thing (see below). |

## Safe to add now

Conservative, non-diagnostic psychoeducation, in the exact shape the existing
16 guides already use (sections + a `tryIt` link into an existing Toolkit
exercise where a genuine fit exists, references to peer-reviewed or
widely-cited sources, no treatment or diagnostic claims). None of these
require new product surface — they slot into the existing `LIBRARY_GUIDES`
array and `LibraryGuideCategory` type, the same way the trauma-informed,
loneliness and life-transitions guides were added this session.

1. **Anger as a secondary emotion** — closes the `daily_life_and_self` gap. `tryIt` candidate: none of the existing Toolkit tools are anger-specific; this guide would stand without one, same as a few of the existing 16.
2. **After a breakup or divorce** — closes part of the `relationships` gap. Could reasonably link to `values-compass` (rebuilding a sense of self) as `tryIt`.
3. **Trust after being let down** — closes the rest of the `relationships` gap; distinct from the breakup guide (this is about one relationship wound, not necessarily a breakup).
4. **Coping with a new diagnosis** — yours or someone else's. Distinct from `grief-process` (nothing has died) and from `life-transitions` (the "neutral zone" framing doesn't fit a diagnosis the same way). Could link to `safe-place` as `tryIt`, same as the trauma-informed guide.
5. **The weight of financial stress** — closes `work_and_money`. This is squarely self-help territory (normalizing financial anxiety, practical grounding, not financial advice) as long as it stays in psychoeducation and never strays into actual financial guidance.
6. **Parenting when you're already stretched thin** — closes the largest gap found (`parenthood`, 8 onboarding items, zero content). Should speak to the specific items in the group (co-parenting conflict, feeling like you're failing, no time for yourself) rather than generic "self-care" framing. `tryIt` candidate: `energy-audit` or `boundary-builder`.
7. **Carrying something you haven't told anyone** — closes most of `hidden_struggles` (shame/secrecy theme), explicitly excluding `thoughts_that_scare_me`. Should validate secrecy as a protective response to shame without implying the person should disclose anything specific.
8. **Who am I right now** — a light identity/meaning guide for `identity_and_meaning`. This is the one entry here that most needs a careful, non-prescriptive tone (no claim about what identity "should" look like); still standard self-help territory, not a clinical topic.

## Needs a qualified mental-health professional's review before anything is written

These are flagged separately because the risk of a wrong turn, not just an
incomplete one, is real — getting them wrong can actively make things worse,
not just fail to help. None should be authored unilaterally in code.

- **`thoughts_that_scare_me` (intrusive thoughts).** This sits at the edge of OCD-spectrum presentations. Self-help content here has two specific, well-documented failure modes: (a) under-serving it by treating it as ordinary anxiety, or (b) writing reassurance-style content that is specifically counter-therapeutic for OCD (reassurance-seeking is a maintaining behaviour, not a relief valve, in the condition this item most likely touches). This is exactly the kind of thing that needs an OCD-literate clinician's input on framing before a single sentence is written, not a careful writer's best guess.
- **Substance use / addiction.** Not present anywhere in the current onboarding taxonomy — the product doesn't currently ask about it or claim to serve it. `RelapsePreventionPlan.tsx` (Toolkit, safety category) is deliberately generic (triggers/warning signs/coping/support network) and never names substance use, which is the right call for a non-clinically-reviewed tool. Adding substance-use-specific content is a strategic decision (does Theralink want to serve this population at all, and if so, under what safety protocol) before it's a content-writing task.
- **Eating disorders / body image.** Same situation: absent from the onboarding taxonomy entirely. Self-help content on eating or body image carries a well-known risk of being read as instructional by someone with disordered eating; this category should not be added without an eating-disorder-literate clinician's sign-off on every sentence, not just a general review pass.
- **Domestic violence / abuse.** Also absent from the taxonomy. Safety-planning content for someone in an abusive relationship has sharp, specific requirements (digital safety, who might be reading the device, how to exit a conversation quickly) that a general self-help template does not meet. This needs input from a DV specialist, not an adaptation of the existing guide format.
- **Postpartum depression (as distinct from general parenting stress above).** The "parenting when stretched thin" guide above is safe precisely because it stays in ordinary-stress territory. A guide that names postpartum depression specifically would be making an implicit screening claim the product isn't set up to back — if this is wanted, it should be paired with a real screening pathway (e.g. an Edinburgh Postnatal Depression Scale assessment, the same way PHQ-9/GAD-7 already exist in the assessments Toolkit category), which is a clinical decision, not a copy-writing one.
- **Anything describing a specific severe-mental-illness experience** (psychosis, bipolar episodes, personality-disorder patterns). None of these appear in the current onboarding taxonomy or anywhere in this gap analysis as a live need — noted here only so a future contributor doesn't add them casually. If ever requested, the bar is the same as the items above: clinical sign-off before any content exists, not after.

## Long-term roadmap

This section ties together what's still open across the whole session, so
nothing tracked elsewhere gets silently dropped.

**From this analysis (content):**
- Write the 8 "safe to add now" guides above, same conservative template as the existing 16 (follow-up task, not attempted in this pass — these are genuinely new content decisions, not a gap-finding exercise, and deserve their own focused pass).
- Get clinical input on the 6 "needs review" items above before any of them are added, including whether some (substance use, eating disorders, DV) should be added to the onboarding taxonomy at all — that's a product/clinical decision, not just a content one.

**Still blocked on the founder (from `FOUNDER_ACTIONS.md`, not re-litigated here):**
- Clinical sign-off on the safeguarding protocol itself (distinct from, and more urgent than, the content-review items above).
- Hosting/data-residency confirmation, AI provider contract terms, crisis-directory partner approval, external pentest, legal review (US health-data law, HIPAA/BAA, minors policy).
- **New, from this pass:** clinical review of each "needs a qualified mental-health professional's review" item above before it becomes a product decision, specifically naming which (if any) the founder wants to pursue.

**Still open from `REMEDIATION_PLAN.md`'s own status update:**
- Phase 4: broad `SECURITY DEFINER` execute review (106/111 pre-existing findings), storage policy review.
- Phase 5: legal counsel review, provider contract evidence for Trust Centre claims.
- Phase 6: authenticated end-to-end QA, full accessibility audit, staging sign-off.

**Not blocked, but not yet done:**
- The 8 safe-to-add guides above.
- Deciding whether `work_and_money`, `identity_and_meaning` and `parenthood` deserve their own Library categories (they currently have none) or should fold into existing ones — a naming/taxonomy decision, not a content-writing one, worth resolving before the guides above are written so they land in the right category from the start.
