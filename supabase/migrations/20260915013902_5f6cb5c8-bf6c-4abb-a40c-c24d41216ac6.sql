DROP TRIGGER IF EXISTS trg_notify_therapist_client_request ON public.client_requests;
CREATE TRIGGER trg_notify_therapist_client_request
AFTER INSERT ON public.client_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_client_request();

DROP TRIGGER IF EXISTS trg_notify_session_request_created ON public.session_requests;
CREATE TRIGGER trg_notify_session_request_created
AFTER INSERT ON public.session_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_session_request_created();

DROP TRIGGER IF EXISTS trg_notify_session_request_status ON public.session_requests;
CREATE TRIGGER trg_notify_session_request_status
AFTER UPDATE OF status ON public.session_requests
FOR EACH ROW EXECUTE FUNCTION public.notify_session_request_status();

DROP TRIGGER IF EXISTS trg_notify_client_new_message ON public.therapist_client_messages;
CREATE TRIGGER trg_notify_client_new_message
AFTER INSERT ON public.therapist_client_messages
FOR EACH ROW EXECUTE FUNCTION public.notify_client_new_message();

DROP TRIGGER IF EXISTS trg_notify_therapist_client_accepted ON public.therapist_clients;
CREATE TRIGGER trg_notify_therapist_client_accepted
AFTER UPDATE OF status ON public.therapist_clients
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_client_accepted();

DROP TRIGGER IF EXISTS trg_notify_therapist_of_risk_flag ON public.risk_flags;
CREATE TRIGGER trg_notify_therapist_of_risk_flag
AFTER INSERT ON public.risk_flags
FOR EACH ROW EXECUTE FUNCTION public.notify_therapist_of_risk_flag();