# Layout rules
- The client top bar (tablet/computer) is three zones: Menu and Back, logo, Get support; sign-out lives in the Menu and Profile only.
- Parts an admin can pause are listed once in `src/config/pausedAreas.ts` (a `pause_*` feature flag that is on while paused); their routes are wrapped in `PausedGate` and the menu reads `usePausedAreas`, so the padlock and the notice always agree. Never list crisis help, privacy or anything a therapist and their own client share.

- Use `PausableLink` for links/cards to pausable areas; `usePauseStatus` shares one live subscription to the public, non-personal `app_pause_state` projection, so cards and gates change together without polling.
