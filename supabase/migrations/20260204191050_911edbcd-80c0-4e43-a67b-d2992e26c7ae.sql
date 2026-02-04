-- Add audit trigger for check_ins table to track all modifications to sensitive mental health data
-- Note: PostgreSQL doesn't support triggers on SELECT, so we audit INSERT, UPDATE, DELETE

CREATE TRIGGER audit_check_ins_access
  AFTER INSERT OR UPDATE OR DELETE ON public.check_ins
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_sensitive_access();

COMMENT ON TRIGGER audit_check_ins_access ON public.check_ins IS 'Audit logging for sensitive mental health check-in data modifications';