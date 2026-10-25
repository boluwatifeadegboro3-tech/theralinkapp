# Architecture rules

- Type therapist application submission payloads against the generated database insert type so missing application fields are caught before submission.

- Tour step navigation is one-shot per active step through `useTourStepNavigation`; destinations may consume query parameters without the tour restoring them and creating a navigation loop.
- Keep AppShell statically imported by App so root providers do not depend on a separate lazy-loaded shell file.
- Auth owns sign-in routing (not the public-page redirect guard); protected destinations preserve a validated local path, query and hash so email returns and MFA cannot be overridden by competing redirects.
- Route waits show the immediately visible branded splash without a blank delay or route entrance fade, preventing repeated flashes during authentication handoffs.
- Failed page-file loads may request cache-busted HTML once per session while preserving the destination; offline and ordinary render errors never trigger automatic navigation, preventing stale-release reload loops.
- Moment detours use account-scoped, expiring session state and validated return routes that preserve sequence query markers; closing or signing out clears that state to avoid lost work and shared-device leaks.
- Focus-area autosaves carry explicit context snapshots and run in order with an unmount-only flush, so rapid edits cannot overwrite newer user details.
- Account-dependent route guards fail closed with bounded, retryable recovery, so failed profile or approval reads never expose protected content or leave an endless splash.
- Resolve recommended destinations through appRoutes and prescribed homework through assignmentRoutes; real-life focus steps open their account-owned action workspace, keeping instructions and explicit completion separate from directory navigation.
- Progress "real-life" insights come from the progress-insights function, which enforces at least two dated mentions per item in code and caches per user per day; moment/tool writing reaches AI prompts only through _shared/moment-writing.ts so every feature reads it the same way.
