import { Info } from 'lucide-react';

/** Plain-English explanation of each admin/founder section: what it shows, why it matters, what to do. */
export interface SectionGuide { what: string; why: string; todo: string }

export const ADMIN_GUIDES: Record<string, SectionGuide> = {
  analytics: { what: 'Sign-ups, daily activity, check-ins, tracks and circles over the period you pick.', why: 'Shows whether people are joining and coming back.', todo: 'Compare with the last period. A drop in check-ins usually means reminders or the first week need attention.' },
  funnel: { what: 'Each step from landing page to sign-up to finishing onboarding, and how many people drop at each step.', why: 'The biggest drop is where new people get stuck.', todo: 'Fix the step with the largest fall-off first.' },
  insights: { what: 'Anonymous groupings: countries, age bands, what people come for.', why: 'Tells you who Theralink is actually serving.', todo: 'Use it to decide which content, languages and crisis numbers matter most.' },
  users: { what: 'Every account with its role, join date and actions (change role, add a strike, delete).', why: 'This is where you manage individual people.', todo: 'Search by name or email. Deleting removes all of their data and cannot be undone.' },
  flags: { what: 'Safety signals raised by check-ins or Thera (for example crisis words or sharp mood drops).', why: 'These are the most urgent items on the platform.', todo: 'Review every unresolved flag daily. Resolve only after the person has been shown crisis resources or their therapist is aware.' },
  moderators: { what: 'Who moderates which peer circles and tracks.', why: 'Every circle needs a responsible moderator.', todo: 'Make sure no active circle is left without one.' },
  agendas: { what: 'The session plans circles follow.', why: 'Keeps circle sessions structured and safe.', todo: 'Edit only if a circle topic changes.' },
  circles: { what: 'All peer circles with their agenda and moderator.', why: 'Shows which groups are running.', todo: 'Assign an agenda and a moderator to each new circle.' },
  tracks: { what: 'Guided programmes and who looks after them.', why: 'Tracks are the main structured learning in Theralink.', todo: 'Assign a moderator to review content and questions.' },
  applications: { what: 'Every therapist application, with all answers from milestones 1 to 9 and the "Before you approve" checklist.', why: 'Only verified therapists may see clients.', todo: 'Check the licence on the official register, match the ID, then approve. Approve stays locked until required items are filled.' },
  marketplace: { what: 'Therapists shown in Find a therapist.', why: 'What clients see when they search.', todo: 'Remove a listing (with a reason the therapist will see) if it breaks the rules; relist when fixed.' },
  verification: { what: 'Therapists asking for their credentials to be verified after approval.', why: 'Verified badges build trust with clients.', todo: 'Open each document and confirm it matches the profile.' },
  profilechanges: { what: 'Edits therapists made to their public profile that need a check.', why: 'Stops misleading claims going live.', todo: 'Approve or reject each change.' },
  waitlist: { what: 'People waiting for a place in a full circle.', why: 'Shows demand for new circles.', todo: 'Open a new instance (A, B, C) when a waitlist grows.' },
  earlyaccess: { what: 'Sign-ups for features not yet released.', why: 'Measures interest before building.', todo: 'Invite these people first when a feature launches.' },
  feedback: { what: 'Messages people sent from the Feedback card, with the page they were on.', why: 'Direct words from users about what is confusing or broken.', todo: 'Read weekly and fix repeated complaints first.' },
  errors: { what: 'Crashes and failures people hit in the app, with the page and time.', why: 'Each one is someone who saw an error screen.', todo: 'Fix errors that repeat or affect many people.' },
  featureFlags: { what: 'Switches to turn features on or off without a release.', why: 'Lets you hide something broken quickly.', todo: 'Turn a feature off if it is causing errors, then fix it.' },
  supportTickets: { what: 'Support requests from users and therapists.', why: 'Unanswered tickets lose trust.', todo: 'Reply to every open ticket within one working day.' },
};

export const FOUNDER_GUIDES: Record<string, SectionGuide> = {
  overview: { what: 'The health line, an AI briefing, this week vs last week sign-ups, activated accounts, live therapist and client pairs, and where sign-ups came from.', why: 'Answers "is Theralink growing and being used?" in one glance.', todo: 'Watch live pairs and active users most: they show real use, not just sign-ups.' },
  people: { what: 'Every therapist and client with join date, last activity, how often they use Theralink and what they have done.', why: 'Lets you spot individuals to thank, help or follow up.', todo: 'Click a row for detail. Contact therapists marked "Not yet" activated. Export to CSV if needed.' },
  engagement: { what: 'Check-ins, Moments, Thera chats, digests opened, therapist and client pairs, Day 7 and Day 30 return rates, people at risk of leaving and top focus areas.', why: 'Shows whether people keep coming back between sessions.', todo: 'Reach out to at-risk users and stalled pairs. A low Day 7 return means the first week needs work.' },
  live: { what: 'Who is online now, full platform analytics (growth, wellbeing, AI, therapists, revenue, notifications, feature usage) and each person\'s sign-up journey.', why: 'The complete picture of everything happening in Theralink.', todo: 'Use sign-up journeys to see exactly where individuals stopped.' },
};

export function AdminSectionGuide({ guide }: { guide?: SectionGuide }) {
  if (!guide) return null;
  return (
    <details className="border-b border-border py-3 mb-6 text-sm">
      <summary className="cursor-pointer text-muted-foreground flex items-center gap-2">
        <Info className="h-4 w-4 text-primary" aria-hidden /> About this section
      </summary>
      <dl className="space-y-3 pt-4 max-w-3xl">
        <div><dt className="font-medium text-foreground">What this shows</dt><dd className="text-muted-foreground">{guide.what}</dd></div>
        <div><dt className="font-medium text-foreground">Why it matters</dt><dd className="text-muted-foreground">{guide.why}</dd></div>
        <div><dt className="font-medium text-foreground">What to do</dt><dd className="text-muted-foreground">{guide.todo}</dd></div>
      </dl>
    </details>
  );
}
