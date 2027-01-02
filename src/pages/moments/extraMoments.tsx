import { CalendarClock, CalendarDays, Camera, CircleHelp, Hand, Heart, ListChecks, MessageCircle, MessageSquare, PenLine, Scale, Sprout, Stethoscope, Sun, Users, Waves, Wrench } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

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
      subtitle="Shame makes you want to hide. These steps help you see the moment fairly and decide what, if anything, to do."
      howItWorks="Shame blurs what you did with who you are. Writing down only the facts, then deciding whether anything needs putting right, makes room for a fairer view."
      steps={[
        { icon: Camera, label: 'Just the facts', body: 'In one sentence, what happened? Only what a camera would have seen, without the judgement.', doneLabel: 'Okay', waitForTap: true },
        { icon: Scale, label: 'Separate act from self', body: 'Say quietly: "I did something I feel bad about. That does not make me a bad person."', doneLabel: 'I said it', waitForTap: true },
        {
          icon: Users, label: 'Was anyone hurt?', body: 'Pick any that fit.', kind: 'choice', field: 'hurt',
          options: ['Yes, someone was hurt', 'No, it just felt awful', 'Not sure'],
          optionTags: ['For someone hurt', 'For no one hurt', 'For not sure'],
          optionKeywords: [['hurt', 'upset them', 'offended', 'let down', 'harmed'], ['embarrass', 'awkward', 'cringe', 'stupid', 'nobody', 'no one'], ['not sure', "don't know", 'maybe']],
        },
        { icon: Wrench, label: 'Your repair', body: 'One thing you can do: an apology, a message or a fix. Keep it short and do not over-explain.', kind: 'write', field: 'repair', placeholder: 'I will…', onlyFor: [0] },
        { icon: Sun, label: 'Let it go', body: 'Say: "It was awkward, and it is over." Most people have already moved on.', onlyFor: [1], doneLabel: 'I said it', waitForTap: true },
        { icon: Scale, label: 'Ask a fair friend', body: 'Would a fair friend think you owe someone an apology? If you are still unsure, a short "Sorry if that came out wrong" covers it.', onlyFor: [2], doneLabel: 'Okay', waitForTap: true },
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
      toolType="tearful_name_it" savesOnlyWriting
      headingPlain="When tears"
      headingEmphasis="are close"
      subtitle="You do not have to stop the tears or make them happen. Choose what feels comfortable and safe right now."
      howItWorks="Comfort, space and natural breathing can support you while you feel upset. There is no deadline for the feeling to ease."
      steps={[
        { icon: Heart, label: 'Give permission', body: 'If you can, let the tears come. Say: "It makes sense that I feel this."', doneLabel: 'Okay', waitForTap: true },
        { icon: Waves, label: 'Ride the wave', body: 'Uneven breathing is fine while you cry. When you can, breathe out a little longer.', durationSeconds: 20 },
        { icon: Hand, label: 'Comfort your body', body: 'Something soft, a warm drink, or cool water on your face.', doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'Name it', body: 'In a few words, what are the tears about? "I don\'t know" is fine.', kind: 'write', field: 'about', placeholder: 'I think I am crying because…' },
        { icon: CalendarDays, label: 'Does this happen most days?', body: 'Pick the closest answer.', kind: 'choice', field: 'often', single: true, options: ['Yes', 'No'] },
        { icon: Stethoscope, label: 'Tell a doctor or therapist', body: "Crying most days is worth telling a doctor or therapist about, even if you don't know why. If you have had a baby in the last year, tell your midwife, health visitor or doctor soon.", when: { field: 'often', options: [0] }, notAPlan: true, doneLabel: 'Okay', waitForTap: true },
      ]}
      finishLabel="Finish"
      doneText="You don't need a reason to be comforted."
    />
  );
}

/** Dreading something coming up — shrink the future to the next step. */
export function DreadingMoment() {
  const say = useSay();
  usePageMeta({ title: 'Dreading something', description: 'For dread about something coming up: settle your body, separate what you know from what you fear, and choose one small step to prepare.' });
  return (
    <GuidedStepsMoment
      momentId="dreading"
      route="/moments/dreading"
      resumeTitle="Dreading something"
      toolType="dreading_one_step"
      headingPlain="When you're dreading"
      headingEmphasis="what's ahead"
      subtitle="These steps bring you back to today, and to one thing that you can do."
      howItWorks="Your mind rehearses the worst version of an event to protect you. Grounding and planning one concrete step turn that rehearsal into preparation."
      steps={[
        {
          icon: CalendarClock, label: 'What are you dreading?', body: 'Pick any that fit.', kind: 'choice', field: 'what',
          options: ['A conversation', 'An event or appointment', 'Work or a deadline', 'Something I cannot name'],
          optionTags: ['For a conversation', 'For an event', 'For a deadline', 'For something you cannot name'],
          optionKeywords: [['conversation', 'talk', 'tell', 'call', 'confront', 'meeting with'], ['event', 'appointment', 'party', 'wedding', 'doctor', 'dentist', 'interview', 'trip'], ['work', 'deadline', 'project', 'essay', 'assignment', 'exam', 'report'], ['not sure', "can't name", 'no idea', 'everything', 'something']],
        },
        { icon: Sun, label: 'Feel today', body: 'Press your feet into the floor. Name three things you can see. It is not happening yet.' },
        { icon: Scale, label: 'What do you know for certain?', body: 'Only what someone has told you, or what is in writing. "It is at ten, with two people."', kind: 'write', field: 'known', placeholder: 'I know that…' },
        { icon: CircleHelp, label: 'What are you guessing?', body: 'Everything else. Guesses can be wrong, and you do not have to prepare for all of them.', kind: 'write', field: 'guessed', placeholder: 'I am guessing that…' },
        { icon: MessageSquare, label: 'Your first sentence', body: 'Write the first thing you will say. Starting is the hardest part, so have it ready.', kind: 'write', field: 'opening', placeholder: 'I wanted to talk about…', onlyFor: [0] },
        { icon: ListChecks, label: 'Sort the practical things', body: 'Check the time, the place and what you need to bring. Decide when you will leave.', onlyFor: [1], doneLabel: 'Done', waitForTap: true },
        { icon: ListChecks, label: 'Make it tiny', body: 'Write a ten-minute first step, like opening the file and writing the headings.', kind: 'write', field: 'tiny', placeholder: 'For ten minutes I will…', onlyFor: [2] },
        { icon: PenLine, label: 'Name it', body: 'Have a guess at what it is. A few words is enough.', kind: 'write', field: 'named', placeholder: 'I think it is…', onlyFor: [3] },
        { icon: PenLine, label: 'When it is over', body: 'What will you do in the first hour afterwards? Plan something small and good.', kind: 'write', field: 'after', placeholder: 'Afterwards I will…' },
      ]}
      endNote={() => say('Hold on to the next step only. If you dread most days, or dread being with someone because they frighten you, please tell a person who can help.')}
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
        {
          icon: Scale, label: 'Does the guilt fit?', body: 'Pick any that fit.', kind: 'choice', field: 'fits',
          options: ['I hurt someone or went against my values', 'I met my own needs', 'Not sure'],
          optionTags: ['For guilt that fits', 'For meeting your needs', 'For not sure'],
          optionKeywords: [['hurt', 'lied', 'shouted', 'let them down', 'wrong', 'values', 'cheated'], ['rest', 'said no', 'needs', 'myself', 'cancelled', 'boundary', 'time for me'], ['not sure', "don't know", 'maybe']],
        },
        { icon: Sprout, label: 'Your repair', body: 'Write one way to make amends: what you will say or do, and when.', kind: 'write', field: 'repair', placeholder: 'I will…', onlyFor: [0] },
        { icon: Heart, label: 'Your permission', body: 'Meeting your needs is not wrong. Write yourself permission.', kind: 'write', field: 'permission', placeholder: 'I am allowed to…', onlyFor: [1] },
        { icon: MessageCircle, label: 'Check, do not guess', body: 'If it is safe, ask the person how they feel rather than guessing. Their answer is often kinder than the guilt.', onlyFor: [2], doneLabel: 'Okay', waitForTap: true },
      ]}
      finishLabel="I know what to do with it"
      doneText="Guilt does not get to decide for you."
    />
  );
}
