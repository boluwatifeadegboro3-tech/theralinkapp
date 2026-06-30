ALTER TABLE public.check_ins DROP CONSTRAINT IF EXISTS check_ins_mode_check;
ALTER TABLE public.check_ins ADD CONSTRAINT check_ins_mode_check CHECK (
  mode IS NULL OR mode = ANY (ARRAY['guided'::text, 'dump'::text, 'voice'::text, 'quick'::text, 'flow_v1'::text])
);

ALTER TABLE public.check_ins DROP CONSTRAINT IF EXISTS check_free_text_len;
ALTER TABLE public.check_ins DROP CONSTRAINT IF EXISTS check_prompt_response_len;
ALTER TABLE public.check_ins DROP CONSTRAINT IF EXISTS check_helped_response_len;
ALTER TABLE public.check_ins DROP CONSTRAINT IF EXISTS check_reflection_text_length;