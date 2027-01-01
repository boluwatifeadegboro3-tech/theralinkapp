import { Clock, Hand, LifeBuoy, ListChecks, PenLine, Scale, Split } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/**
 * Worry: sort a real problem, which needs a plan, from a "what if", which needs
 * a time and something else to do. "I'm spiralling" did the same job and opens
 * this one. The words were reviewed by a clinician: change them only with
 * another review.
 */
export default function Anxious() {
  usePageMeta({ title: "I can't stop worrying", description: 'Short steps for worry: say what you are worried will happen, tell a real problem from a "what if", then make a small plan or give it a time.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="anxious" route="/moments/anxious" resumeTitle="I can't stop worrying" toolType="anxious_write"
      headingPlain="When you" headingEmphasis="can't stop worrying"
      subtitle="" howItWorks=""
      safetyNote={<UrgentHelpLine text={say("If someone may be in danger, don't put this off.")} linkLabel={say('Get help now')} />}
      steps={[
        { icon: PenLine, label: 'What are you worried will happen?', body: 'One sentence is enough.', kind: 'write', field: 'worry', placeholder: 'I am worried that…' },
        {
          icon: Scale, label: 'Is it happening, or is it a “what if”?', body: 'Pick the closest answer.', kind: 'choice', field: 'control', single: true,
          options: ["It's a real problem now", "It's a “what if”", 'A bit of both'],
        },
        { icon: Split, label: 'Pull them apart', body: 'Write the part you can act on, and when. The rest is a “what if”.', kind: 'write', field: 'part', placeholder: 'At… I will…', onlyFor: [2] },
        { icon: ListChecks, label: 'One thing you can do', body: 'What will you do, and when? Small enough to do today.', kind: 'write', field: 'step', placeholder: 'At… I will…', onlyFor: [0] },
        { icon: LifeBuoy, label: 'If it did happen', body: 'What would you do on the first day, and who would you tell?', kind: 'write', field: 'cope', placeholder: 'I would…', onlyFor: [1] },
        { icon: Clock, label: 'Give it a time', body: "Thinking longer won't answer a “what if”. Choose 15 minutes tomorrow, not close to bedtime.", kind: 'write', field: 'when', placeholder: 'Tomorrow at…', onlyFor: [1, 2] },
        { icon: Hand, label: 'Do something with your hands', body: 'Give it ten minutes. The worry will probably come back. Tell it, "You have a time," and carry on.', durationSeconds: 20 },
      ]}
      endNote={() => <p>{say("That's enough for now. If worry fills most of your days, a doctor or therapist can help.")}</p>}
    />
  );
}
