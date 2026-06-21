# Today's Focus: focus-area + check-in driven, bolder logo

## 1. Pass focus areas + check-in signal into the AI prompt

Edge function `supabase/functions/generate-todays-focus/index.ts`:

- Already loads `profiles.focus_areas` and last 7 days of `check_ins`. Strengthen how they're used:
  - Compute a small `signal` summary server-side: avg mood, avg stress, top 3 feeling tags, whether a check-in exists today, latest reflection snippet.
  - Add an explicit mapping from focus area → preferred categories (e.g. `anxiety` → `anxiety_management` / `mindfulness`; `overthinking` → `overthinking_reduction`; `self-worth` → `self_esteem` / `self_compassion`; `boundaries` → `boundaries`; `stress/burnout` → `stress_management`; `sleep/evenings` → `mindfulness` + route `/ritual/evening`; `grief` → `self_compassion`; `trauma/grounding` → route `/moments/ground`).
- Update the system prompt so the model MUST:
  1. Anchor the intervention in the user's selected `focus_areas` (treated as the long-term theme).
  2. Adapt the wording/route to the most recent check-in signal (e.g. high stress today → grounding/breath route; low mood + rumination tags → self-compassion + `/moments/spiralling`; calm week → reinforcement/gratitude).
  3. Avoid repeating any recent title/category.
- If `focus_areas` is empty, fall back to pure check-in signal (current behavior).

## 2. Deterministic fallback also respects focus areas

In `useDailyFocus.ts` fallback path and `todaysFocusLibrary.ts` seed selection:
- Bias category selection toward categories mapped from `profiles.focus_areas` before applying the date+user hash. Keeps offline/fallback days on-theme instead of random.

## 3. Cache invalidation when focus areas change

Today the row is cached per `(user_id, focus_date)`. If the user changes focus areas mid-day, the cached card no longer matches.
- On successful focus-area save (`FocusAreas.tsx` / `useFocusAreas`), delete today's `daily_focus` row for the user so the next dashboard load regenerates it.

## 4. Bolder TheraLink logo on the card

`src/components/dashboard/DailyFocusCard.tsx`:
- Replace the small `<TheralinkLogo size="xs" />` inside the 28×28 tinted square with a larger, higher-contrast mark:
  - Bump container to 32×32, radius 10, background `rgba(45,74,62,0.12)`.
  - Render `<TheralinkLogo size="sm" />` (or `md` depending on what the component supports — I'll check `TheralinkLogo.tsx` in build mode and use whichever variant renders the bolder forest-green mark).
  - Ensure the SVG uses `FOREST` stroke/fill at full opacity (no muted tint).
- Loading state gets the same bolder mark.

## Files touched
- `supabase/functions/generate-todays-focus/index.ts` — focus-area mapping + stronger prompt
- `src/hooks/useDailyFocus.ts` — focus-area-biased fallback
- `src/lib/todaysFocusLibrary.ts` — small helper to pick categories by focus area
- `src/components/dashboard/DailyFocusCard.tsx` — bolder logo treatment
- `src/hooks/useFocusAreas.ts` (or wherever focus areas are saved) — invalidate today's `daily_focus` row on change

No schema changes. No new tables.

---

## On TheraLink's "success rate" — honest answer

There isn't one, and any number I gave you would be marketing fiction. Here's the realistic picture:

- **No outcome data yet.** TheraLink is pre-launch / early-access. There are no published RCTs, no longitudinal cohort studies, no peer-reviewed effectiveness numbers tied to this product. Anything like "87% of users feel better" would be invented.
- **What the category looks like.** Mental-health apps that *have* been studied (Woebot, Wysa, Headspace, Calm, SilverCloud) typically show **small-to-moderate symptom reductions** (Cohen's d ~0.2–0.5) on PHQ-9/GAD-7 over 4–8 weeks, and **30-day retention of 3–10%** for consumer apps. Even the best-funded ones rarely beat that. That's the realistic ceiling for a between-sessions tool, not 80–90% "success."
- **TheraLink's actual value prop is narrower and more defensible.** It's an adjunct to therapy: reduce between-session drift, give the therapist a 4–7 sentence pre-session digest, surface risk signals earlier. Those are measurable (session-prep time saved, % of clients flagged before deterioration, % of sessions where the digest was opened) — and those are the metrics worth building toward, not a vanity "success rate."
- **What I'd actually track to claim anything later:** WHO-5 / PHQ-9 / GAD-7 delta at 4 and 12 weeks for active users vs. lapsed users; therapist-reported usefulness of the digest; time-to-flag for deterioration. Until you have ~100+ paired data points, any public success figure is a liability (and a regulatory one under BACP/ASA guidance on health claims in the UK).

So the honest line for the landing page is something like *"Designed with therapists, grounded in evidence-based tools (DBT/ACT/CBT). Outcome data publishing as our cohort grows."* — not a percentage.

Approve the plan above and I'll implement the Today's Focus + logo changes.