import { useReading } from '@/hooks/useReading';
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { signInDestination } from "@/lib/authDestination";
import { TheralinkLogo } from "@/components/TheralinkLogo";
import BrandLoader from "@/components/BrandLoader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AuthorizationDetails = {
  authorization_id: string;
  redirect_uri: string;
  client: { id?: string; name?: string | null } | null;
  user?: { id: string; email: string } | null;
  scope: string;
};

const IDENTITY_SCOPE_LABELS: Record<string, string> = {
  openid: "Confirm your identity",
  email: "Share your email address",
  profile: "Share your basic profile",
};

const OUR_ERRORS = [
  "This request is missing its reference. Please start again from the app you were connecting.",
  "There is no way back to the app you came from. You can close this page.",
];

export default function OAuthConsent() {
  const { read } = useReading();
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<AuthorizationDetails | null>(null);
  const [accountEmail, setAccountEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) {
        setError(OUR_ERRORS[0]);
        return;
      }
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        // Preserve the full consent URL through sign-in (and sign-up, which
        // carries the same redirect through onboarding).
        window.location.href = signInDestination(window.location);
        return;
      }
      setAccountEmail(sess.session.user.email ?? null);
      const { data, error: detailsError } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (detailsError) {
        setError(detailsError.message);
        return;
      }
      if (data && "redirect_url" in data) {
        // Already consented — the server wants us straight back at the client.
        window.location.href = data.redirect_url;
        return;
      }
      setDetails(data as AuthorizationDetails);
    })();
    return () => { active = false; };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    setBusy(true);
    const { data, error: decisionError } = approve
      ? await supabase.auth.oauth.approveAuthorization(authorizationId)
      : await supabase.auth.oauth.denyAuthorization(authorizationId);
    if (decisionError) {
      setBusy(false);
      setError(decisionError.message);
      return;
    }
    const target = data?.redirect_url;
    if (!target) {
      setBusy(false);
      setError(OUR_ERRORS[1]);
      return;
    }
    window.location.href = target;
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-border shadow-medium">
          <CardHeader className="text-center">
            <CardTitle className="font-display font-light text-2xl">{read('Connection request')}</CardTitle>
            <CardDescription>{read('Something went wrong')}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center" role="alert">{OUR_ERRORS.includes(error) ? read(error) : error}</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!details) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4">
        <BrandLoader />
      </main>
    );
  }

  const clientName = details.client?.name ?? null;
  const redirectUri = details.redirect_uri ?? null;
  const scopes = (details.scope ?? "").split(" ").map((s) => s.trim()).filter(Boolean);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </div>
        <Card className="border-border shadow-medium">
          <CardHeader className="text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <ShieldCheck className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="font-display font-light text-2xl">{read('Connect this app to Theralink')}</CardTitle>
            {clientName && <p className="text-base font-semibold text-foreground">{clientName}</p>}
            <CardDescription>
              {read('Your Theralink account')}{accountEmail ? <>: <span className="font-medium text-foreground">{accountEmail}</span></> : null}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-sm text-muted-foreground text-center">
              {read("While you are signed in, it can use Theralink's tools for you. It can read only your own records.")}
            </p>
            {redirectUri && (
              <p className="text-xs text-muted-foreground text-center break-all">
                {read('Afterwards you return to')}: {redirectUri}
              </p>
            )}
            {scopes.length > 0 && (
              <ul className="space-y-2">
                {scopes.map((scope) => (
                  <li key={scope} className="flex items-start gap-2 text-sm text-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{IDENTITY_SCOPE_LABELS[scope] ? read(IDENTITY_SCOPE_LABELS[scope]) : `${read('It also asks for')}: ${scope}`}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground text-center">
              {read('It can never see more than you can.')}
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Button variant="hero" className="w-full" disabled={busy} onClick={() => decide(true)}>
                {read('Connect')}
              </Button>
              <Button variant="outline" className="w-full" disabled={busy} onClick={() => decide(false)}>
                {read('Cancel')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
