

# Make TheraLink More Directional for Users

## What This Solves

Right now, TheraLink has many great features but users can feel lost about what to do next, especially when they're in a specific emotional state. The guidance is scattered across different components. This plan creates a clear, unified "Here's what to do right now" system.

---

## Changes Overview

### 1. "How Are You Feeling?" Quick Action Hub (New Component on Dashboard)

Replace the static "Your Guide" banner with a more dynamic, emotion-aware action hub. When a user hasn't checked in yet, show a simple prompt: "What do you need right now?" with quick-access buttons:

- **I'm anxious** -- links to Grounding exercise (Emergency Calm) + Anxiety Reset track
- **I'm stressed** -- links to Breathing exercise + Burnout Recovery track
- **I'm sad** -- links to Chat with Thera + Mood & Depression track
- **I'm spiraling** -- links directly to the Spiral intervention modal
- **I'm okay, just exploring** -- dismisses and shows standard dashboard

This gives users instant direction based on how they feel, without needing to complete a full check-in first.

### 2. Enhanced Post-Check-In Suggestions

The current `PostCheckinSuggestion` component already maps mood/stress to suggestions, but it's limited to 5 scenarios and only 2 suggestions max. Expand it to:

- Cover more feeling tag combinations (lonely, sad, angry, tired, restless)
- Add Peer Circle suggestions when loneliness tags appear
- Add Track suggestions that match the specific feeling (not just emergency tools)
- Include a "Why this helps" micro-explanation for each suggestion
- Show up to 3 suggestions instead of 2

### 3. Contextual "What's Next" Nudges Throughout the App

Add small directional banners on key pages to guide users to the logical next step:

- **After completing a skill practice**: "Nice work! Track how you feel with a check-in" (link to check-in)
- **On the Tracks page**: Show a "Not sure where to start?" card at the top that links to the Guide page with goal-based recommendations
- **On the Circles page**: Add a short explainer card: "Circles are moderated group sessions. A moderator will start the meeting when it's time."

### 4. Improved App Guide with "I'm Feeling..." Pathways

Enhance the existing `/guide` page to include a new "I'm Feeling..." section at the top that maps emotions to specific features:

| If you feel... | Try this first | Then explore |
|---|---|---|
| Anxious or worried | Grounding exercise | Anxiety Reset track |
| Overwhelmed or stressed | Breathing exercise | Burnout Recovery track |
| Sad or low | Chat with Thera | Mood & Depression track |
| Lonely or disconnected | Join a Peer Circle | Loneliness track |
| Stuck or overthinking | Thought Reset exercise | Overthinking track |
| In crisis | Emergency Calm tools | Get Help resources |

Each row is a clickable card that takes users directly to the right feature.

### 5. First-Visit Dashboard Walkthrough

For users who completed onboarding but haven't used any features yet (no check-ins, no skill practices, no modules completed), show a brief 3-step overlay:

- Step 1: "Start here -- do a 30-second check-in to track how you feel"
- Step 2: "Get support -- chat with Thera or try a skill when you need it"
- Step 3: "Go deeper -- start a guided track to build lasting skills"

This only shows once and is dismissed permanently after viewing.

---

## Technical Details

### New Files
- `src/components/dashboard/QuickActionHub.tsx` -- The "What do you need right now?" emotion buttons for the dashboard
- `src/components/dashboard/FirstVisitWalkthrough.tsx` -- One-time 3-step overlay for new users
- `src/components/guide/FeelingPathways.tsx` -- "I'm Feeling..." card grid for the Guide page

### Modified Files
- `src/pages/Dashboard.tsx` -- Replace the static Guide banner with `QuickActionHub` (shown when not checked in) and add `FirstVisitWalkthrough`
- `src/components/checkin/PostCheckinSuggestion.tsx` -- Expand feeling tag coverage, add "Why this helps" text, increase to 3 suggestions, add circle/track suggestions
- `src/pages/AppGuide.tsx` -- Add `FeelingPathways` section at the top of the page
- `src/pages/Tracks.tsx` -- Add a "Not sure where to start?" helper card
- `src/pages/Circles.tsx` -- Add a brief explainer card about how circles work
- `src/i18n/locales/en/dashboard.json` (and other locales) -- Add translation keys for new suggestion types and action hub labels

### State Management
- First-visit walkthrough state stored in `localStorage` (`theralink_walkthrough_seen`)
- Quick action hub dismissal stored in `sessionStorage` (resets each session so users always have the option)

### No Database Changes Required
All directional features use existing data (check-in history, onboarding goals, feeling tags) that's already available through existing hooks.

