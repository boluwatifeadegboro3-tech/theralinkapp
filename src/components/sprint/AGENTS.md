# First week rules
- "Your first week" guidance is authored in `src/lib/firstWeekGuide.ts` and applied only to focus areas the person selected (days take turns across areas); never derive it from writing or mood.
- Each first-week day is one situation question plus one practical step (`ask`/`lens` in firstWeekGuide.ts, item-specific steps override the group); a test fails if any day's guidance mentions breathing, because problems that need solving are not answered with a calming exercise.
- Day titles come from `FIRST_WEEK_TITLES` through `sprintDays`, so Home and the week page always agree.
- Each day's `untilThen` comes from `UNTIL_GROUP` (per focus group) and `tomorrowAsk` previews the next day's real question; The week is an optional Library course (not on Home), so Today's focus stays the one daily step.
