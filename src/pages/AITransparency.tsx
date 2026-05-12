import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MobileBottomNav } from '@/components/MobileBottomNav';

export default function AITransparency() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="font-display font-light text-xl tracking-tight text-foreground">
            How TheraLink uses AI
          </h1>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl space-y-6">
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary/5 border-[1.5px] border-primary/20">
          <ShieldCheck className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-foreground/90 leading-relaxed">
            Plain-English summary of where AI sits in TheraLink, what it does, what it doesn't do, and where client text actually goes.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">What the AI does</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>
              <strong>Pre-session digest for therapists.</strong> About 24 hours before each scheduled session, an automated job synthesises the client's last 14 days of check-ins (mood, stress, sleep, energy, feeling tags, free-text reflections), recurring themes, life-experience tags, and any safeguarding flags into a 4–7 sentence narrative for the therapist.
            </li>
            <li>
              <strong>Optional in-app helpers.</strong> Post-check-in reflections, regulation suggestions, focus insights, the "Thera" companion chat, and a draft session-note helper for therapists. Each only runs when the user explicitly triggers it.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">Risk screening is not done by AI</h2>
          <p className="text-sm text-foreground/90 leading-relaxed">
            Crisis-language detection is a deterministic keyword scan that runs locally in the browser (e.g. "want to die", "kill myself", "hurt myself"). It never sends content to an AI model to make that judgement. When it matches, TheraLink shows the client the get-help resources and creates a safeguarding alert visible to the therapist.
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            Clinical responsibility for risk always remains with the therapist. TheraLink is not an emergency or crisis service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg text-foreground">Where client text goes</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>
              AI requests are routed through the <strong>Lovable AI Gateway</strong>, a server-side proxy. From there, requests are sent to <strong>Google Gemini</strong> (currently Gemini 2.5 Flash for digests). Content is not sent to any other AI provider.
            </li>
            <li>
              Per Google's enterprise Gemini API terms, prompts and responses are <strong>not used to train models</strong> and are not retained beyond what's needed to serve the request. This is distinct from the consumer Gemini app.
            </li>
            <li>
              The original check-in, journal, and reflection content is stored in TheraLink's database, encrypted at rest, with row-level security so only the user (and their therapist where explicitly connected) can read it.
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
          <h2 className="font-display text-lg text-foreground">What the AI does not do</h2>
          <ul className="space-y-3 text-sm text-foreground/90 leading-relaxed list-disc pl-5">
            <li>It does not make clinical decisions, diagnoses, or treatment plans.</li>
            <li>It does not assess or rate suicide or self-harm risk.</li>
            <li>It does not message clients on the therapist's behalf.</li>
            <li>It does not learn from your data over time. Each request is stateless.</li>
          </ul>
        </section>

        <p className="text-xs text-muted-foreground pt-2 border-t border-border/40">
          Questions about this? Email info@theralinkapp.me. Full data terms live in our Privacy Policy and DPA.
        </p>
      </main>

      <MobileBottomNav />
    </div>
  );
}
