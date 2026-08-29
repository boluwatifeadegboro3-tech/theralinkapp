import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ShieldCheck, Globe, Mail, AlertTriangle } from 'lucide-react';

const OFFICIAL_DOMAIN = 'theralinkapp.me';
const OFFICIAL_EMAILS = ['info@theralinkapp.me'];

export default function OfficialTheralink() {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Official Theralink | Verify our domain and contacts</title>
        <meta
          name="description"
          content="How to confirm you are using the official Theralink website and contacting a real Theralink address."
        />
        <link rel="canonical" href={`https://${OFFICIAL_DOMAIN}/official-theralink`} />
      </Helmet>

      <main className="mx-auto max-w-2xl px-6 py-16">
        <Link to="/trust" className="text-sm text-muted-foreground hover:underline">
          ← Trust Centre
        </Link>

        <h1 className="mt-6 font-display text-3xl text-foreground">Official Theralink</h1>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          Theralink is a between-session mental wellbeing product. People can use it on their own to
          check in, reflect and notice patterns, and can choose to share selected information with a
          therapist where a connection exists.
        </p>

        <section className="mt-10 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <Globe className="h-4 w-4" aria-hidden="true" /> Official domain
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Our only official website is{' '}
            <strong className="text-foreground">{OFFICIAL_DOMAIN}</strong> (including{' '}
            <span className="text-foreground">www.{OFFICIAL_DOMAIN}</span>). Check the address bar
            before signing in or sharing anything personal.
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <Mail className="h-4 w-4" aria-hidden="true" /> Confirmed email addresses
          </h2>
          <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
            {OFFICIAL_EMAILS.map((email) => (
              <li key={email}>
                <a className="text-foreground hover:underline" href={`mailto:${email}`}>
                  {email}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">
            Any email that does not end in <strong className="text-foreground">@{OFFICIAL_DOMAIN}</strong>{' '}
            is not from us.
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" /> What we will never ask for
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Theralink will never ask for your password or a one-time authentication code by email,
            message or phone. If you receive a request like that, do not respond, and report it to{' '}
            <a className="text-foreground hover:underline" href={`mailto:${OFFICIAL_EMAILS[0]}`}>
              {OFFICIAL_EMAILS[0]}
            </a>
            .
          </p>
        </section>

        <section className="mt-6 rounded-xl border border-border p-6">
          <h2 className="flex items-center gap-2 text-base font-medium text-foreground">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Before you share anything
            sensitive
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            Confirm the domain, confirm the sender address, and open Theralink directly rather than
            through a link you were sent. Official social accounts will be listed here once they are
            confirmed.
          </p>
        </section>

        <p className="mt-10 text-xs text-muted-foreground">
          Theralink is not an emergency or crisis service and is not monitored continuously.{' '}
          <Link to="/get-help" className="underline">
            Find crisis support
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
