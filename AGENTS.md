# Architecture rules

- Tour step navigation is one-shot per active step through `useTourStepNavigation`; destinations may consume query parameters without the tour restoring them and creating a navigation loop.
- Keep AppShell statically imported by App so root providers do not depend on a separate lazy-loaded shell file.
- Moment detours use account-scoped, expiring session state and validated return routes that preserve sequence query markers; closing or signing out clears that state to avoid lost work and shared-device leaks.