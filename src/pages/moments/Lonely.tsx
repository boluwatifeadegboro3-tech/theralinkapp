import { Mail, MessageCircle, Scale, Send, UserRound, Users } from 'lucide-react';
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
        {
          icon: Users, label: 'What kind of lonely is it?', body: 'Pick any that fit.', kind: 'choice', field: 'kind',
          options: ['Missing someone in particular', 'No one to talk to today', 'Lonely even around people', 'Left out'],
          optionTags: ['For missing someone', 'For no one to talk to', 'For lonely around people', 'For left out'],
          optionKeywords: [['miss', 'missing', 'gone', 'away', 'moved', 'died', 'ex'], ['no one', 'nobody', 'alone', 'on my own', 'quiet', 'isolated'], ['around people', 'crowd', 'surrounded', 'not understood', 'disconnected', 'fake'], ['left out', 'excluded', 'not invited', 'ignored', 'forgotten']],
        },
        { icon: Mail, label: 'Who are you missing, and what would you tell them?', body: 'Write it as a letter. It is never sent.', kind: 'write', field: 'letter', placeholder: 'Dear…', onlyFor: [0] },
        { icon: MessageCircle, label: 'Say one real thing', body: 'Next time you are with someone, share one honest thing about your day. Real connection starts that small.', onlyFor: [2], doneLabel: 'Okay', waitForTap: true },
        { icon: Scale, label: 'Check the story', body: 'What do you know for sure, and what are you guessing about why? Could you ask, or suggest a plan yourself?', onlyFor: [3], doneLabel: 'Done', waitForTap: true },
        { icon: UserRound, label: 'Who could you message in the next hour?', body: 'One name is enough. Someone you would be glad to hear from.', kind: 'write', field: 'who', placeholder: 'Their name…' },
        { icon: Send, label: 'Choose one way to reach out', body: 'Pick the one you can do today.', kind: 'choice', field: 'reach', options: ['Send them a message now', 'Join a Circle', 'Plan one place with people this week'] },
      ]}
      finishLabel="I have my next step" doneText="Connection starts with one small, safe step."
    />
  );
}
