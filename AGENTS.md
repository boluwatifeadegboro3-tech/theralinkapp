# Architecture rules

- Type therapist application submission payloads against the generated database insert type so missing application fields are caught before submission.

- Tour step navigation is one-shot per active step through `useTourStepNavigation`; destinations may consume query parameters without the tour restoring them and creating a navigation loop.
- Keep AppShell statically imported by App so root providers do not depend on a separate lazy-loaded shell file.
- Auth owns sign-in routing (not the public-page redirect guard); protected destinations preserve a validated local path, query and hash so email returns and MFA cannot be overridden by competing redirects.
- Only the first load and sign-in completion show the branded splash; after the first in-app navigation, SplashScreen and route waits render a plain cream fade, so moving between screens never flashes the Theralink loader.
- Failed page-file loads may request network-only cache-busted HTML once per failed asset per session (once per session for unidentified assets) while preserving the destination; offline and ordinary render errors never trigger automatic navigation, preventing stale-release reload loops without blocking later deployments.
- Moment detours use account-scoped, expiring session state and validated return routes that preserve sequence query markers; closing or signing out clears that state to avoid lost work and shared-device leaks.
- Focus-area autosaves carry explicit context snapshots and run in order with an unmount-only flush, so rapid edits cannot overwrite newer user details.
- Account-dependent route guards fail closed with bounded, retryable recovery, so failed profile or approval reads never expose protected content or leave an endless splash.
- Resolve recommended destinations through appRoutes and prescribed homework through assignmentRoutes; real-life focus steps open their account-owned action workspace, keeping instructions and explicit completion separate from directory navigation.
- Progress "real-life" insights come from the progress-insights function, which enforces at least two dated mentions per item in code and caches per user per day; moment/tool writing reaches AI prompts only through _shared/moment-writing.ts so every feature reads it the same way.
- Loading indicators are only SplashScreen (full page) or BrandLoader (inline); a test fails if Loader2 or border spinners return, keeping loading on-brand.
- Client connection requests are created only via submit_client_request_with_intake and cannot be accepted without an attached intake (DB trigger), so therapists always review intake first.
- WCAG 2.2 AA is the formal accessibility target; new interactive components get a jest-axe (`toHaveNoViolations`) regression test rendered in the state where their real content/controls are showing, not just the default render, since the conditional branches are where violations hide.
- Progress section navigation uses the shared accessible tabs with URL-backed selection; keep panels mounted so changing sections preserves review state.
- SQL files in drizzle/migrations authored outside Lovable are not applied automatically; before relying on one, confirm its functions/tables exist on the live database and apply missing pieces via a Lovable migration.
- Every Right Now screen uses MomentChrome's single cream frame (its background/darkText props are ignored), so all Moments stay visually consistent with the approved design.
- The sign-in page opens on a photo screen offering Google, Apple or email; the email form only shows after choosing email (or when a link already carries an email), keeping the first screen simple.
- One active guided track per person is enforced in the database (a trigger pauses the previous track, plus a partial unique index), so every screen that starts or resumes a track gets the rule without its own check.
- New client visitors answer onboarding before an account exists; answers live only in an expiring on-device draft (`src/lib/guestOnboarding.ts`) that signed-in onboarding adopts once and then deletes, so nothing personal reaches the server before sign-up and terms.
- New Right Now Moments are built on `GuidedStepsMoment` (one step card at a time, skip allowed, shared reflection), so every newer Moment behaves and saves identically.
- App emails and Web Push go to everyone; every sending function imports `_shared/admin-only-delivery.ts`, a testing switch (ADMIN_ONLY_DELIVERY=on) that limits delivery to admins. Auth emails are unaffected.
- Therapist homework/suggestions may carry an outside `resource_url` (http/https only, DB-checked); `external_link` items open that link in a new tab via `opensExternally`, never a Theralink route.
- Today's Focus steps for a day stay fixed once generated; only a focus-area change (force=true) regenerates them, so steps never shift by themselves.
- Public pages' link-preview title/description live in `src/lib/shareMeta.ts`; the build writes a per-route HTML copy from it because social crawlers never run JavaScript. Add new public pages there.
- Session card payments use Stripe Connect Express destination charges (pay-session-charge, stripe-connect-account); payment status is only marked paid after the server verifies the Checkout session, so clients cannot self-mark charges.
- Client navigation items live once in `src/components/layout/clientNav.ts` and feed the phone bottom bar, tablet rail, computer sidebar and `ClientMenuDrawer`, so every screen size shows the same areas; the phone bar steps aside on tablets only when a client rail is mounted.
