-- MomentReflection.tsx stored route as /moments/${momentId} verbatim, but
-- the cant_sleep moment's real URL slug uses a hyphen (/moments/cant-sleep).
-- Every already-saved completion for that one moment has a 404'ing route;
-- the client-side bug is fixed separately, but existing rows need repair too.
UPDATE action_completions
SET route = '/moments/cant-sleep'
WHERE route = '/moments/cant_sleep';
