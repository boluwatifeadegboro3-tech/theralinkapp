-- Payment received (therapist) and refund issued (client) notices.
-- One trigger on session_charges covers every way a charge becomes paid
-- (Checkout verification, paid booking confirmation) or refunded, so no
-- payment path can forget to tell anyone. send-notification-emails turns
-- each notice into an email.
CREATE OR REPLACE FUNCTION public.notify_session_charge_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_client_name text;
  v_amount text;
BEGIN
  v_amount := upper(coalesce(NEW.currency, '')) || ' ' || trim(to_char(NEW.amount, 'FM999999990.00'));

  IF NEW.paid_status = 'paid'
     AND (TG_OP = 'INSERT' OR OLD.paid_status IS DISTINCT FROM 'paid') THEN
    SELECT coalesce(nullif(p.public_display_name, ''), nullif(p.nickname, ''), 'A client')
      INTO v_client_name
      FROM public.profiles p WHERE p.id = NEW.client_id;
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (
      NEW.therapist_id,
      'payment_received',
      'Payment received',
      coalesce(v_client_name, 'A client') || ' paid ' || v_amount || ' for the session on ' || to_char(NEW.session_date, 'FMDD Mon YYYY') || '.',
      '/therapist?view=admin&billingTab=payments'
    );
  END IF;

  IF TG_OP = 'UPDATE' AND NEW.refunded_at IS NOT NULL AND OLD.refunded_at IS NULL THEN
    INSERT INTO public.notifications (user_id, kind, title, body, route)
    VALUES (
      NEW.client_id,
      'payment_refunded',
      'Your refund is on its way',
      'We have refunded ' || v_amount || ' for the session on ' || to_char(NEW.session_date, 'FMDD Mon YYYY') || '. It usually reaches your card in 5 to 10 working days.',
      '/my-therapist'
    );
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.notify_session_charge_change() FROM public, anon, authenticated;

DROP TRIGGER IF EXISTS session_charge_notify ON public.session_charges;
CREATE TRIGGER session_charge_notify
  AFTER INSERT OR UPDATE OF paid_status, refunded_at ON public.session_charges
  FOR EACH ROW EXECUTE FUNCTION public.notify_session_charge_change();
