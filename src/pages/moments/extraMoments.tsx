import { Wind, Hand, Heart, PenLine, Droplets, Sun, CalendarClock, ListChecks, Footprints, Scale, Sprout } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Feeling ashamed or embarrassed — soften the body, then speak to yourself like a friend. */
export function AshamedMoment() {
  usePageMeta({ title: 'Feeling ashamed', description: 'Ease the hot rush of shame or embarrassment: soften your body, name what happened, and answer it the way a kind friend would.' });
  return (
    <GuidedStepsMoment
      momentId="ashamed"
      route="/moments/ashamed"
      resumeTitle="Feeling ashamed"
      toolType="ashamed_kind_words"
      headingPlain="When shame"
      headingEmphasis="feels hot"
      subtitle="Shame makes you want to hide. These steps help the rush pass so you can see the moment more fairly."
      howItWorks="Shame is a body alarm as much as a thought. Gentle breathing or noticing the room may help make space for a fairer view. You do not have to force touch, posture, or kindness."
      steps={[
        { icon: Wind, label: 'Slow the rush', body: 'In for four, out for six. Drop your shoulders as you breathe out. Stop if you feel dizzy.', kind: 'breath', durationSeconds: 50 },
        { icon: Hand, label: 'Lift your head', body: 'Gently lift your gaze and soften your shoulders. Or hold something familiar.' },
        { icon: Scale, label: 'Separate act from self', body: 'Say quietly: "I did something I feel bad about. That does not make me a bad person."' },
        { icon: PenLine, label: 'Kind words', body: 'What would you say to a friend who felt this way?', kind: 'write', field: 'kind_words', placeholder: 'I would tell them…' },
      ]}
      finishLabel="I feel a little softer"
      doneText="One moment does not decide who you are."
    />
  );
}

/** Tearful or on the edge of crying — let it move through safely. */
export function TearfulMoment() {
  usePageMeta({ title: 'Feeling tearful', description: 'When tears are close: give yourself permission, breathe through the wave, comfort your body, and name what the tears are about.' });
  return (
    <GuidedStepsMoment
      momentId="tearful"
      route="/moments/tearful"
      resumeTitle="Feeling tearful"
      toolType="tearful_name_it"
      headingPlain="When tears"
      headingEmphasis="are close"
      subtitle="You do not have to stop the tears or make them happen. Choose what feels comfortable and safe right now."
      howItWorks="Comfort, space and natural breathing can support you while you feel upset. There is no deadline for the feeling to ease."
      steps={[
        { icon: Heart, label: 'Give permission', body: 'If you can, let the tears come. Say: "It makes sense that I feel this."' },
        { icon: Wind, label: 'Breathe with the wave', body: 'Uneven breathing is fine. When you can, breathe out a little longer.' },
        { icon: Droplets, label: 'Comfort your body', body: 'Something soft, a warm drink, or cool water on your face.' },
        { icon: PenLine, label: 'Name it', body: 'In a few words, what are the tears about?', kind: 'write', field: 'about', placeholder: 'I think I am crying because…' },
      ]}
      finishLabel="The wave has eased"
      doneText="You don't need a reason to be comforted."
    />
  );
}

/** Dreading something coming up — shrink the future to the next step. */
export function DreadingMoment() {
  usePageMeta({ title: 'Dreading something', description: 'For dread about something coming up: settle your body, separate what you know from what you fear, and choose one small step to prepare.' });
  return (
    <GuidedStepsMoment
      momentId="dreading"
      route="/moments/dreading"
      resumeTitle="Dreading something"
      toolType="dreading_one_step"
      headingPlain="When you're dreading"
      headingEmphasis="what's ahead"
      subtitle="Dread lives in the future. These steps bring you back to today and one thing you can actually do."
      howItWorks="Your mind rehearses the worst version of an event to protect you. Grounding and planning one concrete step turn that rehearsal into preparation."
      steps={[
        { icon: Footprints, label: 'Feel today', body: 'Press your feet into the floor. Name three things you can see. It is not happening yet.' },
        { icon: CalendarClock, label: 'Know versus fear', body: 'What do you know will happen? What are you only guessing?' },
        { icon: Sun, label: 'Picture it going okay', body: 'Not perfect, just okay. What would that look like?' },
        { icon: ListChecks, label: 'One small step', body: 'One small thing you could do today to feel more ready.', kind: 'write', field: 'one_step', placeholder: 'Today I could…' },
      ]}
      finishLabel="I have my next step"
      doneText="Hold just the next step. Come back whenever the dread returns."
    />
  );
}

/** Feeling guilty — check whether the guilt fits, then repair or release. */
export function GuiltyMoment() {
  usePageMeta({ title: 'Feeling guilty', description: 'Work through guilt: say what happened, check whether the guilt fits the facts, then choose to repair or to let it go.' });
  return (
    <GuidedStepsMoment
      momentId="guilty"
      route="/moments/guilty"
      resumeTitle="Feeling guilty"
      toolType="guilty_repair"
      headingPlain="When guilt"
      headingEmphasis="won't settle"
      subtitle="Guilt can be a useful signal or an old habit. These steps help you tell which, and what to do next."
      howItWorks="Guilt that fits the facts points to a repair. Guilt that does not fit, such as guilt for resting or saying no, eases when you name it and act against it gently."
      steps={[
        { icon: PenLine, label: 'What happened?', body: 'In one or two sentences: what did you do or not do, and who was affected?', kind: 'write', field: 'what', placeholder: 'I…' },
        { icon: Scale, label: 'Does it fit?', body: 'Did you hurt someone or go against your values? Or did you just meet your own needs?' },
        { icon: Sprout, label: 'Repair or release', body: 'If it fits, find one way to make amends. If not: "I am allowed to have needs."' },
        { icon: PenLine, label: 'Your choice', body: 'Write the repair you will make, or the permission you give yourself.', kind: 'write', field: 'choice', placeholder: 'I will… / I am allowed to…' },
      ]}
      finishLabel="I know what to do with it"
      doneText="Guilt does not get to decide for you."
    />
  );
}
