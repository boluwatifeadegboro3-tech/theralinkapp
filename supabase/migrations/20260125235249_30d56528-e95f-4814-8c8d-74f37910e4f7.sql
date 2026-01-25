-- Create function to enforce seat limits at database level
CREATE OR REPLACE FUNCTION public.enforce_seat_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.used_seats > NEW.seat_count THEN
    RAISE EXCEPTION 'Seat limit exceeded: % used of % available', NEW.used_seats, NEW.seat_count;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger on organization_licenses to prevent exceeding seat limits
DROP TRIGGER IF EXISTS enforce_seat_limit_trigger ON public.organization_licenses;
CREATE TRIGGER enforce_seat_limit_trigger
  BEFORE UPDATE ON public.organization_licenses
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_seat_limit();