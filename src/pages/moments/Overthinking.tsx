import { CheckCircle2, Clock, Compass, ListChecks, PenLine, Scale, Search, Users } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Overthinking: name the question, reality-test it, choose what would settle it, then write a decision script. */
export default function Overthinking() {
  usePageMeta({ title: "I'm overthinking", description: 'When you cannot stop going over a decision or question: reality-test it, choose what would settle it and write a short decision script.' });
  return (
    <GuidedStepsMoment
      momentId="overthinking" route="/moments/overthinking" resumeTitle="I'm overthinking" toolType="overthinking_reset"
      headingPlain="When you are" headingEmphasis="overthinking"
      subtitle="More thinking rarely settles it. A clear decision for now usually does."
      howItWorks="Testing the question against what you actually know, then writing a decision you can review later, gives your mind a reason to stop re-checking."
      steps={[
        { icon: PenLine, label: 'What are you stuck on?', body: 'Write the decision or question in one sentence.', kind: 'write', field: 'question', placeholder: 'I keep going over…' },
        { icon: Scale, label: 'Reality check', body: 'Ask yourself: what do I actually know? What am I assuming? Will this matter in a year?' },
        {
          icon: Compass, label: 'What would settle it?', body: 'Pick any that fit.', kind: 'choice', field: 'settle',
          options: ['One more piece of information', 'Asking someone I trust', 'Just deciding', 'Nothing, it is a loop'],
          optionTags: ['For more information', 'For asking someone', 'For deciding', 'For a loop'],
          optionKeywords: [['information', 'find out', 'check', 'research', 'know more', 'facts'], ['ask', 'friend', 'someone', 'advice', 'talk to', 'partner', 'family'], ['decide', 'deciding', 'choose', 'pick', 'commit'], ['loop', 'nothing', 'round and round', 'keeps coming back']],
        },
        { icon: Search, label: 'Get that one thing', body: 'Write the one question that would settle it, and where you will find the answer. Then stop looking.', kind: 'write', field: 'info', placeholder: 'I need to know… I will check…', onlyFor: [0] },
        { icon: Users, label: 'Who and what you will ask', body: 'One person, one clear question.', kind: 'write', field: 'ask', placeholder: 'I will ask… whether…', onlyFor: [1] },
        { icon: ListChecks, label: 'Your decision script', body: 'Finish the sentence: "Given what I know now, I will… and I will look at it again on…"', kind: 'write', field: 'decision', placeholder: 'Given what I know now, I will…', onlyFor: [2] },
        { icon: Clock, label: 'Give it a time', body: 'More thinking will not settle a loop. Pick a time tomorrow for fifteen minutes on it. Until then, answer it with "Not now."', kind: 'write', field: 'later', placeholder: 'Tomorrow at…', onlyFor: [3] },
        { icon: CheckCircle2, label: 'Close the loop', body: 'Say: "I have decided for now." When the thought comes back, answer it with what you just wrote instead of thinking it through again.', doneLabel: 'I said it', waitForTap: true },
      ]}
      finishLabel="I have decided for now" doneText="You can review it later. For now, it is decided."
    />
  );
}
