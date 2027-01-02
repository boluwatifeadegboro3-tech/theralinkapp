import { Baby, DoorOpen, Heart, MessageSquareX, PenLine, Undo2, Users, Wind } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/**
 * The minute before shouting: distance first, then the body, then what is
 * needed. It never advises letting anger out (hitting, shouting), which tends
 * to keep it going, and its words never change between visits.
 */
export default function AboutToSnap() {
  usePageMeta({ title: "I'm about to snap", description: 'Small steps for the moment before you shout: get a little distance, bring your body down, and find what you need to say.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="about-to-snap" route="/moments/about-to-snap" resumeTitle="I'm about to snap" toolType="about_to_snap"
      headingPlain="You don't have to" headingEmphasis="say anything yet" subtitle="" howItWorks=""
      safetyNote={<UrgentHelpLine text={say('If you think you may hurt someone, or yourself, move away from them now and get help.')} linkLabel={say('Get help now')} />}
      steps={[
        {
          icon: Users, label: 'Are you with someone now?', body: 'Pick any that fit.', kind: 'choice', field: 'with',
          options: ['Yes, with children', 'Yes, with an adult', "No, I'm alone", "I'm about to send a message"],
          optionKeywords: [['child', 'kids', 'baby', 'son', 'daughter', 'toddler'], ['partner', 'husband', 'wife', 'mother', 'father', 'boss', 'colleague'], ['alone'], ['message', 'text', 'email', 'send', 'post']],
        },
        { icon: Baby, label: 'With children', body: 'See that they are safe where they are. Then say, "I need a minute. I\'m coming back." Go to the next room, and leave the door open if they are small. A baby can lie safely in the cot while you step outside for a few minutes.', onlyFor: [0], waitForTap: true },
        { icon: DoorOpen, label: 'With an adult', body: 'Say: "I want to talk about this, but not like this. Give me twenty minutes." Then go. You don\'t need to have the last word.', onlyFor: [1], waitForTap: true },
        { icon: MessageSquareX, label: 'About to send a message', body: "Don't send it. Copy it into here instead. It will still be true in an hour, and you may be able to say it better.", kind: 'write', field: 'not_sent', onlyFor: [3], notAPlan: true },
        { icon: Wind, label: 'Bring your body down', body: 'Loosen your hands and your jaw. Let your breath out slowly, longer than you breathe in, for one minute. Cold water on your wrists is good as well. Hitting something, or shouting it out, tends to keep anger going.', kind: 'breath', durationSeconds: 60 },
        { icon: Heart, label: 'What is underneath?', body: 'Pick any that fit.', kind: 'choice', field: 'underneath', options: ["I'm exhausted", 'I feel hurt', 'I feel treated unfairly', "I'm scared", 'I have asked too many times', "I'm hungry or in pain"] },
        { icon: PenLine, label: 'What do you need?', body: 'Write one sentence that begins with "I need". Not "You always".', kind: 'write', field: 'need', placeholder: 'I need…' },
        { icon: Undo2, label: 'When you go back', body: 'Begin gently: "I got angry. I\'ve thought about it. What I need is…" If you already snapped: "I\'m sorry that I shouted. It wasn\'t your fault that I was so tired." Children do well with that sentence too.', waitForTap: true },
      ]}
      endNote={() => say('You stopped in time, or you came back and put it right. Both count. If you often get so angry that you frighten others or yourself, talk to a doctor or therapist. If it is you who are afraid of somebody at home, open Get help now.')}
    />
  );
}
