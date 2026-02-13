

# Remove Logo Background + Move Feedback to Profile

## 1. Fix Logo Background

The current logo image (`src/assets/theralink-logo.png`) has a white/square background. To show just the two hearts without any background:

- Add CSS to the `TheralinkLogo` component to make the white background transparent using `mix-blend-mode: multiply` (works on light backgrounds) or by adding a CSS filter approach
- Alternatively, since this is a JPEG-origin image with a white background baked in, the cleanest fix is to apply `mix-blend-mode: multiply` which hides white pixels on light backgrounds, and for dark mode use `mix-blend-mode: screen` to hide dark surroundings
- Also update the Profile page header brand text from "TheraLink" to "THERALINK" for consistency

### File: `src/components/TheralinkLogo.tsx`
- Add `mix-blend-mode: multiply` and `dark:mix-blend-mode: screen` styles to the `<img>` tag so the white background becomes invisible against any surface

## 2. Move Feedback Button into Profile Page

Currently the `FeedbackButton` is rendered globally in `App.tsx` as a floating button on every page. We will:

### File: `src/App.tsx`
- Remove `<FeedbackButton />` from the layout and its import

### File: `src/pages/Profile.tsx`
- Add a new "Send Feedback" card section (alongside the existing "More Features" and "Account" cards)
- Import the feedback dialog logic (reuse the existing `FeedbackButton` component but render it as a card button instead of a floating button)
- Create a `FeedbackSection` inline or import a new component that shows a card with a "Send Feedback" button that opens the same dialog

### File: `src/components/FeedbackButton.tsx`
- Refactor to export two things:
  - `FeedbackDialog` -- just the dialog part (type selector, textarea, submit)
  - `FeedbackButton` -- the original floating button (kept for backward compatibility but no longer used in App.tsx)
- Add a new exported `FeedbackCard` component that renders a Card with a button to open the dialog, suitable for embedding in the Profile page

