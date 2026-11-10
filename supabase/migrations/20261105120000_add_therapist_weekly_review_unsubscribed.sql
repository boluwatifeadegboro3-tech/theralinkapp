-- SECURITY FIX (third-party security review, Resend section): the Sunday
-- weekly-review email (send-therapist-weekly-review) links to
-- "https://theralinkapp.me/email-unsubscribe" with no token appended, and
-- that page in turn calls an edge function (handle-email-unsubscribe) that
-- doesn't exist -- so the "Unsubscribe" link in every weekly-review email is
-- dead. Fixing this needs somewhere to record the opt-out.
--
-- A new, separate column rather than reusing reengagement_email_unsubscribed:
-- the two are different email types (re-engagement nudges vs. the therapist
-- weekly review) with independent opt-outs -- a therapist unsubscribing from
-- one should not silently unsubscribe them from the other.
alter table public.profiles
  add column if not exists therapist_weekly_review_unsubscribed boolean not null default false;
