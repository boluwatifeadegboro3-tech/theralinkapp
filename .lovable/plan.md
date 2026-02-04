
# Plan: Enhance Today's Practice, Trend Chart, AI Chat & Insights

This plan addresses four key areas to make the app smarter and more personalized.

---

## 1. Today's Practice Improvements

### Current Issues
- Practices are selected randomly based on day-of-year
- No consideration of user's current emotional state
- No time-of-day relevance
- Limited engagement feedback

### Proposed Improvements

**A. Mood-Aware Suggestions**
Recommend practices based on current mood/stress from latest check-in:

| User State | Practice Type |
|------------|---------------|
| High stress (7+) | Grounding, breathing exercises |
| Low mood (<4) | Energizing, self-compassion practices |
| Anxious feeling tags | Calming techniques |
| Evening + high stress | Wind-down exercises |
| Morning | Energizing start-of-day practices |

**B. Better Selection Logic**
- Fetch latest check-in data when selecting practice
- Prioritize skills the user has practiced before (familiarity)
- Consider skill confidence ratings (suggest lower confidence skills)
- Add variety (don't repeat same practice within 3 days)

**C. Visual Enhancements**
- Add "Why this practice?" micro-explanation
- Show estimated benefit (e.g., "Good for high stress days")
- Add completion celebration with confetti
- Track and display practice streak

**Files to modify**:
- `src/components/dashboard/TodaysPractice.tsx` - Mood-aware logic
- `src/components/dashboard/InlinePractice.tsx` - Enhanced completion state

---

## 2. 7-Day Trend Chart Improvements

### Current Issues
- Basic pattern detection (only finds lowest day)
- Limited insights from the data
- No correlation analysis
- Week-over-week comparison not visualized

### Proposed Improvements

**A. Enhanced Pattern Detection**
- Detect morning vs evening patterns
- Find stress-mood correlation (when stress goes up, does mood go down?)
- Identify feeling tag clusters (what emotions appear together?)
- Track check-in consistency patterns

**B. Richer Visualizations**
- Add feeling tag frequency mini-visualization
- Show week-over-week comparison line (ghost previous week)
- Highlight significant events/outliers
- Add daily emoji indicators for mood ranges

**C. Actionable Insights**
Multiple pattern insights instead of just one:

| Pattern | Insight Example |
|---------|-----------------|
| Day-of-week | "Mondays tend to be harder for you" |
| Time correlation | "Your mood improves when stress decreases" |
| Trend change | "Things have been getting better since Tuesday" |
| Consistency | "You've checked in 5 days in a row!" |

**D. Interactive Features**
- Tap on a day to see full details (mood, stress, feelings, reflection)
- Toggle between mood-only and mood+stress view
- Show recommended actions based on patterns

**Files to modify**:
- `src/components/dashboard/TrendChart.tsx` - Enhanced patterns and visualizations

---

## 3. AI Chat Issue Investigation & Fixes

### Potential Issues to Address

**A. Greeting Reliability**
- Ensure personalized greeting always loads
- Add fallback if greeting hook fails
- Cache greeting to prevent flicker

**B. Response Context**
- Verify user context is being passed correctly
- Ensure support_preference is being applied
- Fix any streaming issues causing incomplete responses

**C. Error Handling**
- Better handling of rate limit (429) errors
- Show friendly message if AI is temporarily unavailable
- Retry logic for transient failures

**D. Performance**
- Add typing indicator sooner
- Show "Thera is thinking..." while loading context
- Optimize context fetching
make AI reply faster

**Files to modify**:
- `src/components/support/SupportChatContainer.tsx` - Greeting reliability
- `src/hooks/usePersonalizedGreeting.ts` - Add fallback and caching
- `src/hooks/useSupportChat.ts` - Better error handling

---

## 4. AI Insights & Personalized Insights Improvements

### Current Issues
- Insights generated once per day (may miss real-time patterns)
- Limited personalization
- Fallback insights are generic
- Focus Areas insights are basic

### Proposed Improvements

**A. Real-Time Pattern Detection**
- Detect patterns immediately after check-in
- Generate "just noticed" insights
- Alert for concerning patterns (3-day decline)

**B. More Personalized Content**
- Reference specific skills user has practiced
- Connect insights to active learning tracks
- Use feeling tags in recommendations
- Personalize based on time-of-day patterns

**C. Better Insight Categories**

| Category | Example |
|----------|---------|
| **Prediction** | "Based on your patterns, tomorrow might be challenging" |
| **Milestone** | "You've maintained 5+ mood for a week!" |
| **Connection** | "Your mood improves when you practice grounding" |
| **Suggestion** | "Users like you found the anxiety track helpful" |
| **Pattern** | "You tend to feel anxious on Sunday evenings" |

**D. Focus Areas Enhancement**
- More detailed weekly progress breakdown
- Goal-specific progress indicators
- Skill effectiveness tracking (which skills improve mood?)
- Visual progress toward goals

**Files to modify**:
- `supabase/functions/generate-ai-insights/index.ts` - Better insight generation
- `src/components/dashboard/AIInsightsPanel.tsx` - Display improvements
- `src/components/dashboard/FocusAreas.tsx` - Enhanced progress tracking

---

## Implementation Order

| Step | Task | Priority | Impact |
|------|------|----------|--------|
| 1 | Fix AI chat greeting reliability | High | Quick fix |
| 2 | Mood-aware Today's Practice | High | High |
| 3 | Enhanced Trend Chart patterns | Medium | High |
| 4 | AI Insights personalization | Medium | Medium |
| 5 | Focus Areas progress tracking | Low | Medium |

---

## Technical Details

### Today's Practice - New Selection Logic
```
1. Fetch latest check-in (mood, stress, feeling_tags)
2. Fetch recent practice log (avoid repeats)
3. Score each available practice:
   - +3 if matches current stress level
   - +2 if matches time-of-day
   - +1 if practiced before (familiarity)
   - -2 if practiced in last 3 days
4. Select highest scoring practice
```

### Trend Chart - New Patterns
```
1. Day-of-week analysis (current)
2. Morning vs evening mood comparison
3. Stress-mood correlation (r-value)
4. Consecutive day trends
5. Feeling tag frequency analysis
```

### AI Chat - Greeting Fallbacks
```
1. Try personalized greeting from hook
2. If fails, use time-of-day greeting
3. If no user data, use default welcome
4. Cache successful greeting for session
```

---

## Expected Outcomes

After implementation:
- **Today's Practice**: Feels personally relevant to current emotional state
- **Trend Chart**: Provides actionable insights, not just data display
- **AI Chat**: Reliable, personalized opening that remembers you
- **AI Insights**: More frequent, more personalized, more actionable

---

## Files Summary

| File | Changes |
|------|---------|
| `src/components/dashboard/TodaysPractice.tsx` | Mood-aware selection logic |
| `src/components/dashboard/InlinePractice.tsx` | Enhanced completion state |
| `src/components/dashboard/TrendChart.tsx` | Multiple patterns, better visualization |
| `src/components/support/SupportChatContainer.tsx` | Greeting reliability |
| `src/hooks/usePersonalizedGreeting.ts` | Caching and fallbacks |
| `src/hooks/useSupportChat.ts` | Better error handling |
| `supabase/functions/generate-ai-insights/index.ts` | Better insight generation |
| `src/components/dashboard/AIInsightsPanel.tsx` | Display improvements |
| `src/components/dashboard/FocusAreas.tsx` | Enhanced progress tracking |
