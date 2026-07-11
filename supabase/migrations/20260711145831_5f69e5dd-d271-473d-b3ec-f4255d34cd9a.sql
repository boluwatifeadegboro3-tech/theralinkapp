ALTER TABLE public.profiles ALTER COLUMN therapist_available SET DEFAULT true;
UPDATE public.profiles SET therapist_available = true WHERE therapist_available IS NULL;