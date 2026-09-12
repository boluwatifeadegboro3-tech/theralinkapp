ALTER TABLE public.check_ins DROP CONSTRAINT IF EXISTS check_ins_mode_check;
ALTER TABLE public.check_ins ADD CONSTRAINT check_ins_mode_check CHECK (
  mode IS NULL OR mode = ANY (ARRAY['guided'::text, 'dump'::text, 'voice'::text, 'quick'::text, 'flow_v1'::text, 'evening_ritual'::text, 'reflection'::text, 'tool_reflection'::text])
);