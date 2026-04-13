

## Add translateY to Scroll Fade-In Animation

The fade-in hook and `FadeSection` wrapper are already in place across the landing page. Currently the CSS only transitions `opacity`. The fix is a two-line CSS change.

### Changes

**`src/index.css`** — update `.fade-section` and `.fade-section.is-visible`:
- `.fade-section`: add `transform: translateY(20px)` and include `transform` in the transition property
- `.fade-section.is-visible`: add `transform: translateY(0)`

That's it — no other files need changes.

