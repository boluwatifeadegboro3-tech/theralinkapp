ALTER TABLE public.check_ins DROP CONSTRAINT valid_wellbeing_inputs;
CREATE OR REPLACE FUNCTION public.validate_wellbeing_inputs() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ DECLARE k text; v jsonb; BEGIN
 IF NEW.wellbeing_inputs IS NULL THEN RETURN NEW; END IF;
 IF jsonb_typeof(NEW.wellbeing_inputs)!='object' THEN RAISE EXCEPTION 'invalid_wellbeing_ratings'; END IF;
 FOR k,v IN SELECT * FROM jsonb_each(NEW.wellbeing_inputs) LOOP
  IF k NOT IN ('emotional','stress','sleep','functioning','coping') THEN RAISE EXCEPTION 'unknown_wellbeing_dimension'; END IF;
  IF v!='null'::jsonb AND (jsonb_typeof(v)!='number') THEN RAISE EXCEPTION 'invalid_wellbeing_rating'; END IF;
  IF jsonb_typeof(v)='number' AND ((v::text)::numeric<0 OR (v::text)::numeric>10) THEN RAISE EXCEPTION 'wellbeing_rating_out_of_range'; END IF;
 END LOOP; RETURN NEW; END $$;
CREATE TRIGGER validate_wellbeing_inputs BEFORE INSERT OR UPDATE OF wellbeing_inputs ON public.check_ins FOR EACH ROW EXECUTE FUNCTION public.validate_wellbeing_inputs();
REVOKE ALL ON FUNCTION public._connect_client_invite(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public._connect_client_invite(uuid,uuid) TO service_role;