import { Users, Mail, UserRound, Send } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Loneliness eases through one real connection: say what you miss, then reach one person. */
export default function Lonely() {
  usePageMeta({ title: 'Feeling lonely', description: 'For lonely moments: write the unsent letter, pick one person to reach, and get a message ready to send.' });
  return (
    <GuidedStepsMoment
      momentId="lonely" route="/moments/lonely" resumeTitle="Feeling lonely" toolType="lonely_letter"
      headingPlain="Feeling" headingEmphasis="lonely"
      subtitle="Loneliness can happen even around other people."
      howItWorks="Name the kind of lonely, say what you miss, then reach one person."
      steps={[
        { icon: Users, label: 'What kind of lonely is it?', body: 'Pick the closest.', kind: 'choice', field: 'kind', options: ['Missing someone in particular', 'No one to talk to today', 'Lonely even around people', 'Left out'] },
        { icon: Mail, label: 'Who are you missing, and what would you tell them?', body: 'Write it as a letter. It is never sent.', kind: 'write', field: 'letter', placeholder: 'Dear…' },
        { icon: UserRound, label: 'Who could you message in the next hour?', body: 'One name is enough. Someone you would be glad to hear from.', kind: 'write', field: 'who', placeholder: 'Their name…' },
        { icon: Send, label: 'Choose one way to reach out', body: 'Pick the one you can do today.', kind: 'choice', field: 'reach', options: ['Send them a message now', 'Join a Circle', 'Plan one place with people this week'] },
      ]}
      finishLabel="I have my next step" doneText="Connection starts with one small, safe step."
    />
  );
}
