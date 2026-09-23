# Cleaner, calmer Theralink landing pages

## Landing-page spacing and structure
- Keep the existing cream, forest-green, serif-led Theralink direction; this is a cleanup, not a redesign.
- Give the client and therapist landing experiences more breathing room on phones and desktop, with consistent section widths, vertical spacing, and clearer separation between ideas.
- Reduce visual density by shortening repeated copy, grouping related information, and replacing crowded card collections with simpler rows or lists where appropriate.
- Keep the important journey intact: audience choice, clear value, product preview, how it works, trust/privacy, questions, and one final action.
- Apply the same spacing and hierarchy rules to the dedicated therapist landing page so the public experience feels consistent.

## Clean up the circled hero area
- Turn the links and reassurance copy beneath the main button into one compact, organised support block instead of four loosely spaced lines.
- Keep “Find professional support” available without competing with the main action.
- Combine the sign-in, privacy, free-use, no-card, and worldwide messages into a clearer hierarchy with fewer gaps and repeated visual styles.
- Keep the product preview visibly connected to the hero while adding enough separation that it does not feel attached to the reassurance copy.

## Add Theralink to Home Screen
- Replace the floating prompt that covers or pushes page content with a compact notice placed naturally beneath the top navigation on mobile.
- Show it on the first eligible visit when Theralink is not already installed, rather than waiting until a later visit.
- Use the requested single message: “Tap here to add Theralink to your Home Screen for the best experience.”
- Make the notice itself the action: open the device install prompt where supported, and use the correct Share/Add to Home Screen guidance on iPhone.
- Keep a small close control, remember dismissal, hide the notice once installed, and remove the duplicate dashboard install prompt so users see only one organised invitation.

## Calm presentation and reliability
- Preserve responsive layouts and safe-area spacing so the notice, navigation, buttons, and preview never overlap.
- Use the existing design tokens and Button controls for consistent light/dark readability and accessible focus states.
- Keep movement subtle and respect reduced-motion settings.
- Investigate the captured module-loading failure as part of the mobile opening check so the cleaned landing page reliably appears after the Theralink loading screen.

## Validation
- Review both client and therapist landing views on narrow phone, standard phone, tablet, and desktop widths.
- Confirm the circled hero area is compact, aligned, and readable without crowding or large dead gaps.
- Test first visit, dismissal, repeat visit, installed mode, iPhone guidance, and supported Android/browser installation.
- Confirm there is no second install invitation on the dashboard and no content is covered when the notice appears.
- Verify the landing page opens after the loader, links still work, and the project checks pass.

## Technical details
- Rework the existing landing hero and public landing sections rather than introducing a new visual system.
- Consolidate the two current install-prompt implementations into the existing global home-screen prompt and render it in a non-overlay public-page position.
- Preserve manifest and offline behavior; this change only improves prompt timing, placement, copy, and interaction.