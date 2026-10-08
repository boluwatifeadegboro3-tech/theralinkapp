-- founder_signup_journeys() was created in the previous migration but
-- PostgREST's schema cache didn't pick up the new RPC automatically,
-- producing "Could not find the function public.founder_signup_journeys
-- ... in the schema cache". Same fix as the precedent in
-- 20261006042135_... and 20261003060052_....
NOTIFY pgrst, 'reload schema';
