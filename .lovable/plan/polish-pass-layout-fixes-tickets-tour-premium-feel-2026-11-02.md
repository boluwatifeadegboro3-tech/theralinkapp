# Polish pass: layout fixes, tickets, tour, premium feel

## 1. Enterprise Setup (image 1)
- The two choices are squashed ovals with text overflowing. Replace with two full-width stacked option rows (icon, title, one-line description, chevron), consistent card radius, tighter vertical rhythm, logo and card spaced properly on mobile and desktop.

## 2. Logo icon size in the sidebar (image 2)
- Thera AI and Toolkit use the Theralink mark, which renders visibly smaller/lighter than other icons. Give `TheralinkMark` an icon mode that fills the same 20px box with the same stroke weight and colour as the other nav icons; apply in client sidebar, bottom nav and therapist sidebar.

## 3. Create ticket not working (image 3)
- Confirmed cause: the support tickets tables do not exist in the live database (the migration was never applied). Apply the support tickets migration (tickets + replies, RLS: owner reads/creates own, admins read/reply all, grants).
- Show a clear error toast if creation fails, close the dialog and show the new ticket on success.

## 4. Therapist console cut off on PC (image 4)
- Sidebar and main content overlap: the content is pushed under the sidebar. Fix the desktop layout so the sidebar takes its own fixed width column and the main area starts beside it (no overlap, no clipped labels), and the empty-state hero centres within the content area.

## 5. Today's steps: smooth transition
- Opening a step from Today's Focus gets a short shared fade/slide-in (about 200ms, reduced-motion respected) instead of a hard jump; the step page shows its header immediately with no flash.

## 6. Wellbeing summary more detailed
- Add to the summary: period covered, number of check-ins and activities, mood range and trend (versus previous period), best and hardest day with what was noted, top helpful activity, focus area movement. Each line only appears when there is real data; otherwise "Not enough yet".

## 7. Tour redesign
- Cleaner card: step counter as small dots, title, short body, and one footer row: "Skip" as a quiet text button on the left, "Back" and "Continue" on the right with equal height. Consistent padding, fixed width on desktop, full-width bottom sheet on mobile, soft highlight ring on the target.

## 8. Premium feel sweep
- Apply the same quiet clinical styling to the above screens and any similar option-card screens: consistent radii, one shadow style, aligned spacing scale, no overflowing text, refined buttons.

## Technical notes
- Files: `src/pages/EnterpriseSetup.tsx`, `src/components/TheralinkMark.tsx`, `ClientSidebar.tsx`, `TherapistSidebar.tsx`, `TherapistLayout.tsx`, `src/pages/SupportTickets.tsx`, `src/components/onboarding/AppTour.tsx`, Today's Focus and focus step pages, `src/pages/Growth.tsx`.
- New migration recreating `support_tickets` and `support_ticket_replies` with RLS and grants.
- Verify with Playwright at 1280px and mobile width; run AppTour tests.
