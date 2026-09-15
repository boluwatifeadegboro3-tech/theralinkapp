import { useNavigate } from 'react-router-dom';
import { ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';

export default function AITransparency() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell>
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <SmartBackButton label="" size="icon" ariaLabel="Back" />

          <h1 className="font-display font-light text-xl tracking-tight text-foreground">
            How Theralink uses AI
          </h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border-[1.5px] border-primary/20">
          <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground/90 leading-relaxed">
            Plain-English summary of where AI sits in Theralink, what it does, what it doesn't do, and where client text actually goes.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">What the AI does</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>
              <strong>Before your session digest for therapists.</strong> Only if you leave therapist AI summaries switched on in Settings. About 24 hours before each scheduled session, an automated job synthesises the client's last 14 days of check ins (mood, stress, sleep, energy, feeling tags, free-text reflections), recurring themes, life-experience tags, and any safeguarding flags into a 4–7 sentence narrative for the therapist.
            </li>
            <li>
              <strong>Optional in-app helpers.</strong> Post-check in reflections, regulation suggestions, focus insights, the "Thera" companion chat, and a draft session-note helper for therapists. Each only runs when the user explicitly triggers it.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">Risk screening is not done by AI</h2>
          <p className="text-sm text-foreground/90 leading-relaxed">
            Crisis-language detection is a deterministic keyword scan that runs locally in the browser (e.g. "want to die", "kill myself", "hurt myself"). It never sends content to an AI model to make that judgement. When it matches, Theralink shows the client crisis resources for their country. If the client has a connected therapist, the match also creates a risk flag that is shown to that therapist inside their console.
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            <strong>What a risk flag is and is not.</strong> A flag is raised when the keyword scan matches, when a
            check in records a very low mood for several days running, or when a client selects an explicit crisis
            feeling tag. The flag appears in the therapist console and, where the therapist has email alerts on, in a
            notification email. It is a best-effort prompt to look, not real-time monitoring: no one is watching your
            entries as you write them, flags may be seen hours or days later depending on when the therapist next
            works, and Theralink never contacts emergency services for you.
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            Clinical responsibility for risk always remains with the therapist. Theralink is not an emergency or crisis
            service. If you may be in immediate danger, use your local emergency number or a crisis line for your
            country.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">Where client text goes</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>
              AI requests are routed through the <strong>Lovable AI Gateway</strong>, a server-side proxy. From there, requests are sent to <strong>Google Gemini</strong> (Gemini models). Content is not sent to any other AI provider.
            </li>
            <li>
              We do not use your content to train any model, and we do not permit our AI provider to do so under the enterprise API terms we rely on. We publish the current provider terms on request.
            </li>
            <li>
              The original check in, journal, and reflection content is stored in Theralink's database, encrypted at rest, with row-level security so only the user (and their therapist where explicitly connected) can read it.
            </li>
            <li>
              <strong>Direct messages</strong> between client and therapist are <strong>not sent to the AI</strong>. They are stored, scanned locally for crisis keywords, and shown to the therapist.
            </li>
            <li>
              <strong>Journal entries and private reflections</strong> are only sent to the AI when the user actively triggers an AI feature on them. They are never silently sent for analysis.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">What AI doesn't do</h2>
          <ul className="space-y-2 text-sm text-foreground/90 leading-relaxed">
            {[
              'Diagnose mental illness',
              'Replace therapists',
              'Make clinical decisions',
              'Prescribe treatment',
              'Replace emergency services',
              'Share private information with other users',
              'Assess or rate suicide or self-harm risk',
              'Message clients on a therapist\u2019s behalf',
              'Learn from your data over time \u2014 each request is stateless',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <X aria-hidden className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">Human oversight</h2>
          <p className="text-sm text-foreground/90 leading-relaxed">
            Therapists remain responsible for every clinical decision. AI drafts, summarises and
            suggests; a person reviews, edits and decides. Nothing generated by AI is sent to a
            client or added to a clinical record without a therapist choosing to do so. AI is an
            assistant, not a clinician.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">Responsible AI principles</h2>
          <ul className="space-y-2 text-sm text-foreground/90 leading-relaxed">
            {[
              ['Transparency', 'We say plainly where AI is used and what it sees.'],
              ['Privacy', 'We do not use mental health content to train models, and you can switch AI features off entirely in Settings.'],
              ['Human oversight', 'Clinical judgement always stays with the therapist.'],
              ['Fairness', 'Language and suggestions are reviewed to avoid stereotyping or exclusion.'],
              ['Continuous improvement', 'Outputs are reviewed and prompts refined as we learn.'],
              ['Safety', 'Risk detection is deterministic, and crisis resources are always one tap away.'],
            ].map(([title, body]) => (
              <li key={title}>
                <strong className="text-foreground">{title}.</strong> {body}
              </li>
            ))}
          </ul>
        </section>

        <p className="text-xs text-muted-foreground pt-2 border-t border-border/40">
          Questions about this? Email info@theralinkapp.me. Full data terms live in our Privacy Policy and DPA. See also the{' '}
          <a href="/trust" className="text-primary hover:underline">Trust Centre</a>.
        </p>

      </main>

      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
