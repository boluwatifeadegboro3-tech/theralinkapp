-- Inviting your own therapist: accept the newer sharing agreements.
--
-- The table and the function were written when there was one agreement and
-- accept only '2026-11-27.v1'. The app has sent '2026-12-22.v2' since
-- 22 December, and now sends '2026-12-31.v3' with the corrected wording, so
-- every new invitation would be refused as "agreement_required".
--
-- Only the version check changes; the rest of the function stays exactly as it
-- is on the live database. Safe to run more than once.

DO $$
DECLARE c record; d text; n text;
BEGIN
  FOR c IN SELECT conname FROM pg_constraint
    WHERE conrelid = 'public.client_sharing_agreements'::regclass AND contype = 'c'
      AND pg_get_constraintdef(oid) LIKE '%agreement_version%'
  LOOP
    EXECUTE format('ALTER TABLE public.client_sharing_agreements DROP CONSTRAINT %I', c.conname);
  END LOOP;
  ALTER TABLE public.client_sharing_agreements ADD CONSTRAINT client_sharing_agreements_agreement_version_check
    CHECK (agreement_version IN ('2026-11-27.v1', '2026-12-22.v2', '2026-12-31.v3'));

  d := pg_get_functiondef('public.create_signed_therapist_invite(text,text,text,text,text)'::regprocedure);
  IF position('2026-12-31.v3' IN d) = 0 THEN
    n := replace(d, 'p_version IS DISTINCT FROM ''2026-11-27.v1''',
      'coalesce(p_version, '''') NOT IN (''2026-11-27.v1'', ''2026-12-22.v2'', ''2026-12-31.v3'')');
    IF n = d THEN
      RAISE EXCEPTION 'create_signed_therapist_invite is not the version this change expects. Nothing was changed; please send this message to Claude.';
    END IF;
    EXECUTE n;
  END IF;
END $$;

-- Should show: true, true
SELECT
  position('2026-12-31.v3' IN pg_get_functiondef('public.create_signed_therapist_invite(text,text,text,text,text)'::regprocedure)) > 0 AS invitations_accept_new_agreement,
  EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.client_sharing_agreements'::regclass
    AND pg_get_constraintdef(oid) LIKE '%2026-12-31.v3%') AS records_accept_new_agreement;
