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
        { icon: Wind, label: 'Slow the rush', body: 'Breathe in for four, out for six. Let your shoulders drop on every out-breath. Do this five times if comfortable; return to natural breathing if you feel dizzy.', kind: 'breath', durationSeconds: 50 },
        { icon: Hand, label: 'Lift your head', body: 'If comfortable, gently lift your gaze and soften your shoulders. You can hold a familiar object instead of touching your body.' },
        { icon: Scale, label: 'Separate act from self', body: 'Say quietly: "I did something I feel bad about. That does not make me a bad person." Mistakes are things you do, not who you are.' },
        { icon: PenLine, label: 'Kind words', body: 'What would you say to a good friend who felt this way about the same thing?', kind: 'write', field: 'kind_words', placeholder: 'I would tell them…' },
      ]}
      finishLabel="I feel a little softer"
      doneText="You do not need to decide what this moment says about you. A fair response can start small."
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
        { icon: Heart, label: 'Give permission', body: 'If you are somewhere you can, let the tears come. Say to yourself: "It makes sense that I feel this."' },
        { icon: Wind, label: 'Breathe with the wave', body: 'Let your breath be uneven if it needs to be. When you can, make each out-breath a little longer than the in-breath.' },
        { icon: Droplets, label: 'Comfort your body', body: 'Wrap yourself in something soft, hold a warm drink, or splash cool water on your face once the wave eases.' },
        { icon: PenLine, label: 'Name it', body: 'In a few words, what are the tears about?', kind: 'write', field: 'about', placeholder: 'I think I am crying because…' },
      ]}
      finishLabel="The wave has eased"
      doneText="You can choose comfort without needing an explanation for the tears."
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
        { icon: Footprints, label: 'Feel today', body: 'Press your feet into the floor. Notice three things you can see right now. The event is not happening yet.' },
        { icon: CalendarClock, label: 'Know versus fear', body: 'Think about what you actually know will happen, and what you are only afraid might happen. The fears are guesses, not facts.' },
        { icon: Sun, label: 'Picture it going okay', body: 'Imagine the event going reasonably well, not perfectly. What would "okay" look like?' },
        { icon: ListChecks, label: 'One small step', body: 'What is one small thing you could do today to feel a little more ready?', kind: 'write', field: 'one_step', placeholder: 'Today I could…' },
      ]}
      finishLabel="I have my next step"
      doneText="The future feels smaller when you only hold the next step. Come back to this whenever the dread returns."
    />
  );
}

/** Feeling guilty — check whether the guilt fits, then repair or release. */
export function GuiltyMoment() {
  usePageMeta({ title: 'Feeling guilty', description: 'Work through guilt: calm the body, check whether the guilt fits the facts, then choose to repair or to let it go.' });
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
        { icon: Wind, label: 'Steady first', body: 'Take three comfortable breaths before you think it through. Follow the circle only if it feels helpful.', kind: 'breath', durationSeconds: 30 },
        { icon: Scale, label: 'Does it fit?', body: 'Did you actually go against your values or hurt someone? Or are you feeling guilty for meeting your own needs?' },
        { icon: Sprout, label: 'Repair or release', body: 'If it fits, think of one way to make amends. If it does not, remind yourself: "I am allowed to have needs."' },
        { icon: PenLine, label: 'Your choice', body: 'Write down the repair you will make, or the permission you are giving yourself.', kind: 'write', field: 'choice', placeholder: 'I will… / I am allowed to…' },
      ]}
      finishLabel="I know what to do with it"
      doneText="Guilt does not have to decide for you. Consider what, if anything, needs repair."
    />
  );
}
