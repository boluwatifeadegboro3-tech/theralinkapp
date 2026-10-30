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
  redirect_url?: string | null;
  redirect_to?: string | null;
  client?: { name?: string | null; redirect_uris?: string[] | null } | null;
  scope?: string | null;
};

const IDENTITY_SCOPE_LABELS: Record<string, string> = {
  openid: "Confirm your identity",
  email: "Share your email address",
  profile: "Share your basic profile",
};

export default function OAuthConsent() {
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
        setError("This authorization request is missing its reference. Please start again from the app you were connecting.");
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
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) {
        window.location.href = immediate;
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
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("The authorization server did not return a way back. You can close this page.");
      return;
    }
    window.location.href = target;
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-border shadow-medium">
          <CardHeader className="text-center">
            <CardTitle className="font-display font-light text-2xl">Connection request</CardTitle>
            <CardDescription>Something went wrong</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground text-center" role="alert">{error}</p>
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

  const clientName = details.client?.name ?? "an app";
  const redirectUri = details.client?.redirect_uris?.[0] ?? null;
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
            <CardTitle className="font-display font-light text-2xl">Connect {clientName} to Theralink</CardTitle>
            <CardDescription>
              Signed in{accountEmail ? <> as <span className="font-medium text-foreground">{accountEmail}</span></> : null}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <p className="text-sm text-muted-foreground text-center">
              {clientName} will be able to call Theralink's enabled tools while you are signed in — reading only your own records, as you.
            </p>
            {redirectUri && (
              <p className="text-xs text-muted-foreground text-center break-all">
                Returns to: {redirectUri}
              </p>
            )}
            {scopes.length > 0 && (
              <ul className="space-y-2">
                {scopes.map((scope) => (
                  <li key={scope} className="flex items-start gap-2 text-sm text-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{IDENTITY_SCOPE_LABELS[scope] ?? `Additional permission requested: ${scope}`}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted-foreground text-center">
              This does not bypass Theralink's permissions or backend policies.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Button variant="hero" className="w-full" disabled={busy} onClick={() => decide(true)}>
                Approve connection
              </Button>
              <Button variant="outline" className="w-full" disabled={busy} onClick={() => decide(false)}>
                Cancel connection
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
