# Fix 404s on /gdpr and /incident-response

The pages exist, but at different paths than the URLs you tried:

- `/incident-response` → actual route is `/security/incident-response`
- `/gdpr` → no such page; the closest equivalent is `/dpia` (Data Protection Impact Assessment, our UK GDPR Article 35 doc)

So the 404 is a routing mismatch, not a broken page.

## Fix

Add alias routes in `src/App.tsx` so the shorter, more guessable URLs also work:

- `/incident-response` → render `IncidentResponse` (same component as `/security/incident-response`)
- `/gdpr` → render `DPIA` (same component as `/dpia`)

Both old paths keep working — these are additive aliases, not replacements. No content, no styling, no other files change.

## Why not just rename?

`/security/incident-response` is already referenced in `public/.well-known/security.txt` as the canonical policy URL, and `/dpia` is linked from `Trust.tsx`. Keeping both means existing links and the security.txt policy URL stay valid while the friendlier URLs you expected also resolve.
