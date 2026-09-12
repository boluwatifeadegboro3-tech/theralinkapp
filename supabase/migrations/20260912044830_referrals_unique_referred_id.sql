-- Prevent a user from being credited as "referred" more than once.
-- track-referral previously only guarded this with a SELECT-then-INSERT in
-- application code, which two concurrent requests (double-click, retry,
-- two tabs) could both pass before either INSERT landed, doubling the
-- referral reward for both parties. A partial unique index makes the
-- second concurrent INSERT fail atomically instead, which the edge
-- function now treats as "already referred."
CREATE UNIQUE INDEX IF NOT EXISTS idx_referrals_referred_id_unique
  ON public.referrals(referred_id)
  WHERE referred_id IS NOT NULL;
