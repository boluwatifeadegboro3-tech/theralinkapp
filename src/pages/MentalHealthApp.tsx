import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { Activity, BookOpen, Building2, CalendarCheck, ClipboardList, Compass, HeartHandshake, Lock, MessageCircle, NotebookPen, Search, ShieldAlert, Stethoscope, UserPlus, Wind } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Footer } from '@/components/Footer';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay, withParts } from '@/i18n/plain';

type Item = { icon: LucideIcon; title: string; body: string };

const CLIENT_ITEMS: Item[] = [
  {
    icon: Activity,
    title: 'Daily check-ins',
    body: 'Log your mood and stress in under a minute. Your Progress page then shows what you have logged over time, so you can see what tends to help.',
  },
  {
    icon: Wind,
    title: 'Moments for hard moments',
    body: 'Short guided exercises for when you feel anxious, panicky, low, lonely, overwhelmed or unable to sleep. Most take a few minutes.',
  },
  {
    icon: Compass,
    title: 'A toolkit of practical skills',
    body: 'Breathing, grounding and thought-reframing exercises drawn from approaches such as CBT, DBT and ACT, ready whenever you need them.',
  },
  {
    icon: BookOpen,
    title: 'Library and guided programmes',
    body: 'Short reads and step-by-step programmes on topics such as anxiety, burnout, low mood and connection.',
  },
  {
    icon: NotebookPen,
    title: 'Journal and reflections',
    body: 'Write privately with guided prompts, then look back at your reflections to notice recurring themes.',
  },
  {
    icon: MessageCircle,
    title: 'Thera, an AI companion',
    body: 'A chat companion for reflection when you want to talk something through. Thera is AI, not a therapist.',
  },
  {
    icon: Search,
    title: 'Professional support when you want it',
    body: 'Browse therapist profiles in the directory, or connect with your own therapist using their code or invite link.',
  },
];

const THERAPIST_ITEMS: Item[] = [
  {
    icon: UserPlus,
    title: 'Bring your existing clients',
    body: 'Invite clients by email, or share your code or link so they can connect from their own Theralink account.',
  },
  {
    icon: HeartHandshake,
    title: 'Support between sessions',
    body: 'See the check-ins, Moments and homework your clients choose to share, so the week does not start from "How was your week?".',
  },
  {
    icon: ClipboardList,
    title: 'Assign homework and see completion',
    body: 'Assign any Theralink tool, Moment, assessment or reading, or an outside link. Preview it before sending and see when it is done.',
  },
  {
    icon: CalendarCheck,
    title: 'Prepare for each session',
    body: 'A pre-session brief brings together what a client has logged since you last met.',
  },
  {
    icon: Stethoscope,
    title: 'Clinical workflows in one place',
    body: 'Session notes, validated assessments such as PHQ-9, GAD-7 and DASS-21, and video sessions.',
  },
  {
    icon: Search,
    title: 'Be found by new clients',
    body: 'A public profile in the Theralink directory. You choose the countries you accept clients from, online or in-person work, and whether you offer a sliding scale.',
  },
];

const STEPS = [
  { title: 'Notice', body: 'A quick check-in puts words to how you are doing today.' },
  { title: 'Steady yourself', body: 'If things feel hard, a short Moment or tool helps your body and mind settle.' },
  { title: 'Reflect and bring it to session', body: 'Your entries build a clearer picture over time. If you are connected to a therapist, they see what you choose to share and can prepare for your next session.' },
];

const LIMITS = [
  'Theralink is not an emergency service. If you are in danger, use Get help, which shows crisis contacts for the country you choose.',
  'Theralink does not diagnose or treat any condition. Assessment scores are indicative and are best read with a qualified professional.',
  'Theralink supports therapy but does not replace it. When you work with a therapist, clinical responsibility stays with them.',
  'Thera is an AI companion. It can get things wrong and is not a clinician.',
  'Your data is encrypted in transit and at rest, protected by access controls, and never used to train AI. You choose what, if anything, to share with a connected therapist.',
];

function ItemGrid({ items }: { items: Item[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className="rounded-xl border border-border bg-card p-5">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
          <h3 className="mt-3 text-base font-medium text-foreground">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
        </li>
      ))}
    </ul>
  );
}

export default function MentalHealthApp() {
  const say = useSay();
  usePageMeta({
    title: 'Mental health app for clients and therapists',
    description:
      'What the Theralink mental health app offers: free check-ins, calming tools and guided programmes for clients, and between-session support tools for therapists.',
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 md:px-6">
          <Link to="/" className="flex items-center gap-2 font-display text-xl text-primary">
            <TheralinkLogo size="sm" className="h-7" />
            {say('Theralink')}
          </Link>
          <Button asChild size="sm">
            <Link to="/onboarding">{say('Start free')}</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 md:px-6 md:py-16">
        <section aria-labelledby="mha-heading" className="max-w-3xl">
          <p className="eyebrow mb-3">{say('Mental health app')}</p>
          <h1 id="mha-heading" className="font-display text-4xl font-light leading-tight text-foreground md:text-5xl">
            {say('Theralink, the mental health app for everyday support and therapy')}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {say('Theralink is a mental health app with two sides. People use it for free to check in, get through hard moments and build practical skills. Therapists use it to stay connected with their clients between sessions. You can use Theralink on its own, with a therapist, or through your organisation.')}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/onboarding">{say('Start free')}</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/become-therapist">{say("I'm a therapist")}</Link>
            </Button>
          </div>
        </section>

        <section aria-labelledby="mha-clients" className="mt-16">
          <h2 id="mha-clients" className="font-display text-2xl text-foreground md:text-3xl">{say('For people looking after their mental wellbeing')}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">
            {say('Theralink is free for clients, with no credit card. Everything below is available whether or not you see a therapist.')}
          </p>
          <div className="mt-6"><ItemGrid items={CLIENT_ITEMS} /></div>
        </section>

        <section aria-labelledby="mha-therapists" className="mt-16">
          <h2 id="mha-therapists" className="font-display text-2xl text-foreground md:text-3xl">{say('For therapists')}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">
            {withParts(say('Your clients pay nothing to join you, check in or message you. Session fees are yours to set. You can start free. <link>See therapist pricing</link>.'), { link: (words) => <Link to="/become-therapist#pricing" className="font-medium text-primary underline underline-offset-2 hover:no-underline">{words}</Link> })}
          </p>
          <div className="mt-6"><ItemGrid items={THERAPIST_ITEMS} /></div>
        </section>

        <section aria-labelledby="mha-orgs" className="mt-16 rounded-xl border border-border bg-card p-6 md:p-8">
          <div className="flex items-start gap-4">
            <Building2 className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <h2 id="mha-orgs" className="font-display text-2xl text-foreground">{say('For organisations')}</h2>
              <p className="mt-2 text-muted-foreground leading-relaxed">
                {say('Offer Theralink to your people. Members use it freely, and you see only anonymised, combined trends, never individual entries.')}
              </p>
              <Link to="/organisations" className="mt-3 inline-block font-medium text-primary underline underline-offset-2 hover:no-underline">
                {say('Theralink for organisations')}
              </Link>
            </div>
          </div>
        </section>

        <section aria-labelledby="mha-how" className="mt-16">
          <h2 id="mha-how" className="font-display text-2xl text-foreground md:text-3xl">{say('How support works')}</h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-border bg-card p-5">
                <span className="text-sm font-medium text-primary">{say('Step')} {i + 1}</span>
                <h3 className="mt-1 text-base font-medium text-foreground">{say(step.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{say(step.body)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="mha-limits" className="mt-16 max-w-3xl">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 id="mha-limits" className="font-display text-2xl text-foreground md:text-3xl">{say('What Theralink is not')}</h2>
          </div>
          <ul className="mt-5 space-y-3">
            {LIMITS.map((line) => (
              <li key={line} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">
            {withParts(say('Read more: <help>Get help</help>, <security>Security and privacy</security>, <evidence>Clinical evidence</evidence> and <ai>AI transparency</ai>.'), { help: (words) => <Link to="/get-help" className="font-medium text-primary underline underline-offset-2 hover:no-underline">{words}</Link>, security: (words) => <Link to="/security-privacy" className="font-medium text-primary underline underline-offset-2 hover:no-underline">{words}</Link>, evidence: (words) => <Link to="/clinical-evidence" className="font-medium text-primary underline underline-offset-2 hover:no-underline">{words}</Link>, ai: (words) => <Link to="/ai-transparency" className="font-medium text-primary underline underline-offset-2 hover:no-underline">{words}</Link> })}
          </p>
        </section>

        <section aria-labelledby="mha-start" className="mt-16 rounded-xl bg-primary/5 p-6 text-center md:p-10">
          <h2 id="mha-start" className="font-display text-2xl text-foreground md:text-3xl">{say('Start where you are')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground leading-relaxed">
            {say('Answer a few short questions and Theralink sets up a space that fits how you feel. Free for clients.')}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link to="/onboarding">{say('Start free')}</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/become-therapist">{say("I'm a therapist")}</Link></Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
