Plan to fix the dashboard click-freeze:

1. Reproduce and identify the blocker
   - Open the authenticated dashboard in the preview at desktop, tablet, and mobile sizes.
   - Click representative dashboard items: Today’s Focus actions, Right now tiles, Between-session support tiles, Thera opener, Connections/My therapist cards, and bottom/sidebar navigation.
   - Inspect the top element under the click target to confirm whether a hidden overlay, route wrapper, tour modal, install prompt, or dialog layer is intercepting clicks.

2. Harden dashboard overlays so they cannot invisibly block the page
   - Review and adjust dashboard-mounted overlays: AppTour, install prompts, check-in resume banner, TheraMoment, offline indicator, milestone modals, and app-shell adornments.
   - Ensure non-visible overlays are fully unmounted, and visible non-modal banners use `pointer-events-none` on their viewport wrapper with `pointer-events-auto` only on their own buttons.
   - Prevent onboarding/tour layers from silently covering the dashboard after the loading screen.

3. Fix the app-shell ref/animation warnings that may destabilize overlay behavior
   - Update animated function components that Framer Motion/AnimatePresence is warning about so refs are not passed to plain function components.
   - Keep TheraMoment/offline/toaster behavior, but make the wrappers safe and non-blocking.

4. Make dashboard actions resilient
   - Verify dashboard cards use direct navigation or clear async states.
   - For cards that call async work before navigation, make sure a failed/non-returning promise cannot make the UI feel frozen.

5. Validate before reporting fixed
   - Re-test the dashboard clicks on desktop/tablet/mobile.
   - Confirm routes change or modals/actions open as expected.
   - Check the console for the existing ref warnings and confirm they are gone or no longer related to dashboard interaction.