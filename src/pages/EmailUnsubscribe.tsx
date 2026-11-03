import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, AlertCircle } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

type State =
  | { kind: "validating" }
  | { kind: "valid" }
  | { kind: "already" }
  | { kind: "invalid"; message: string }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

const EmailUnsubscribe = () => {
  const { t } = useTranslation('common');
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>({ kind: "validating" });

  useEffect(() => {
    if (!token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- bails out of the validation lifecycle when there's no token; state tracks that lifecycle, not a value derivable from props during render
      setState({ kind: "invalid", message: t('unsubscribePage.noToken') });
      return;
    }
    (async () => {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${encodeURIComponent(token)}`,
          { headers: { apikey: SUPABASE_ANON } }
        );
        const data = await res.json();
        if (!res.ok) {
          setState({ kind: "invalid", message: data.error ?? t('unsubscribePage.invalidToken') });
          return;
        }
        if (data.valid === false && data.reason === "already_unsubscribed") {
          setState({ kind: "already" });
        } else if (data.valid) {
          setState({ kind: "valid" });
        } else {
          setState({ kind: "invalid", message: t('unsubscribePage.invalidOrExpired') });
        }
      } catch (e) {
        setState({ kind: "invalid", message: t('unsubscribePage.couldNotValidate') });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const confirm = async () => {
    setState({ kind: "submitting" });
    const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
      body: { token },
    });
    if (error) {
      setState({ kind: "error", message: error.message });
      return;
    }
    if (data?.success || data?.reason === "already_unsubscribed") {
      setState({ kind: "success" });
    } else {
      setState({ kind: "error", message: data?.error ?? t('unsubscribePage.somethingWentWrong') });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-background px-4 py-8"
      style={{
        minHeight: '100dvh',
        paddingTop: 'max(2rem, env(safe-area-inset-top))',
        paddingBottom: 'max(2rem, env(safe-area-inset-bottom))',
      }}
    >
      <Card className="w-full max-w-md mx-auto shadow-sm">

        <CardHeader>
          <CardTitle>{t('unsubscribePage.title')}</CardTitle>
          <CardDescription>{t('unsubscribePage.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {state.kind === "validating" && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <BrandLoader className="h-4 w-4 animate-spin" /> {t('unsubscribePage.validatingLink')}
            </div>
          )}
          {state.kind === "valid" && (
            <>
              <p className="text-sm text-muted-foreground">
                {t('unsubscribePage.confirmPrompt')}
              </p>
              <Button onClick={confirm} className="w-full">
                {t('unsubscribePage.confirmButton')}
              </Button>
            </>
          )}
          {state.kind === "submitting" && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <BrandLoader className="h-4 w-4 animate-spin" /> {t('unsubscribePage.processing')}
            </div>
          )}
          {state.kind === "success" && (
            <div className="flex items-start gap-2 text-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
              <p className="text-sm">{t('unsubscribePage.successMessage')}</p>
            </div>
          )}
          {state.kind === "already" && (
            <div className="flex items-start gap-2 text-foreground">
              <CheckCircle2 className="h-5 w-5 text-primary mt-0.5" />
              <p className="text-sm">{t('unsubscribePage.alreadyMessage')}</p>
            </div>
          )}
          {(state.kind === "invalid" || state.kind === "error") && (
            <div className="flex items-start gap-2 text-destructive">
              <AlertCircle className="h-5 w-5 mt-0.5" />
              <p className="text-sm">{state.message}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default EmailUnsubscribe;
