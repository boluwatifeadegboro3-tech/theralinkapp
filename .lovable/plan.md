

# Show TheraLink Logo Animation During Loading

## Change
Replace the minimal spinner in `PageLoader` with the existing `SplashScreen` component, which displays the TheraLink logo with a scale-in animation and pulsing dots.

## File: `src/App.tsx`
- Update the `PageLoader` component (lines 87-92) to render `<SplashScreen />` instead of the plain spinner
- The `SplashScreen` import is already present in the file (line 15)

This is a one-line swap — the preloading optimization stays in place so the splash screen will rarely be seen, but when it is, it shows the branded logo animation.

