# Supabase backup / disaster-recovery checklist

**This document contains no findings.** It cannot — backups, retention,
and point-in-time recovery are configured in the Supabase project
dashboard, which is infrastructure this coding environment has no access
to at all (not "didn't check," genuinely no credential or network path to
it from here). What follows is the exact list of settings to open and
read yourself, with why each one matters, so checking this takes minutes
rather than requiring you to first work out what to look for.

Produced for THERALINK_MASTER_ROADMAP.md priority 17 ("Database backups,
retention, restore verification, disaster recovery... flagged for you to
check directly in Supabase, not something I can audit here").

## Where to look

Supabase project dashboard → **Database → Backups**.

## What to check, and why it matters for this specific product

1. **Is Point-in-Time Recovery (PITR) enabled, and what's the retention
   window?** Without it, recovery is limited to daily snapshots — a bad
   migration, an accidental `DELETE`/`UPDATE` without a `WHERE` clause, or
   a bug that silently corrupts rows (this session fixed several
   real bugs of exactly that shape — see the PR chain) can only be rolled
   back to the most recent snapshot, losing everything written since.
   PITR lets you restore to a specific minute. Given this product holds
   health data people are actively relying on day to day, the gap between
   "last nightly snapshot" and "right before the bad write" is real data
   loss, not a hypothetical.
2. **What's the backup retention period?** Free/Pro-tier Supabase
   projects have materially different default retention (as short as a
   few days on lower tiers). Confirm it matches what you'd actually need
   if a problem surfaced a week or two after it happened, not just the
   next day.
3. **Has a restore ever actually been tested?** A backup that has never
   been restored is unverified — Supabase's own tooling lets you restore
   to a new project to test this without touching production. If this has
   never been done, it's worth doing once deliberately rather than
   discovering a backup doesn't work during a real incident.
4. **Is the project's compute/storage tier one that includes backups at
   all?** Confirm this isn't accidentally sitting on a tier where backups
   are an add-on that was never enabled.

Secondary, same dashboard area or **Settings → General**:

5. **Project region** — relevant to both the DR story (where backups
   physically live) and the international-transfer question flagged as
   unresolved in `GDPR_TECHNICAL_CONTROLS_INVENTORY.md` §6.
6. **Who has dashboard access, and is it 2FA-protected?** The backups
   themselves are only as safe as the account that can delete the
   project or disable them — worth confirming this isn't a single
   unprotected login.

## What this document is not

Not a disaster-recovery *plan* (who does what, in what order, with what
communication, if the database is actually lost) — that's a separate
document worth writing once the above is confirmed, not before. Not a
substitute for actually opening the dashboard and reading the current
settings; nothing above should be assumed true or false until you do.
