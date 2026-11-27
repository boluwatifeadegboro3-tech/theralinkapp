import { Wind, Hand, Heart, PenLine, Footprints, ListChecks, Scale, Sprout, Sun, MessageSquare, Coffee, Compass } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

type Def = Parameters<typeof GuidedStepsMoment>[0] & { meta: { title: string; description: string } };

/** Help-first Moments for everyday pressure: calm the body, one practical step, then optional writing. */
export const PRESSURE_MOMENTS: Record<string, Def> = {
  'fear-of-failure': {
    meta: { title: 'Scared of failing', description: 'When fear of failing stops you starting: calm the alarm, shrink the task and take one brave step.' },
    momentId: 'fear-of-failure', route: '/moments/fear-of-failure', resumeTitle: 'Scared of failing', toolType: 'fear_of_failure_step',
    headingPlain: 'When you are', headingEmphasis: 'scared of failing',
    subtitle: 'Fear of failing is your mind trying to protect you. You can thank it and still take a small step.',
    howItWorks: 'Calming the body first lowers the alarm. Then making the step tiny means failing at it is almost impossible.',
    steps: [
      { icon: Wind, label: 'Calm the alarm', body: 'Breathe in for four, out for six, five times. Let your shoulders drop on each out-breath.' },
      { icon: Scale, label: 'Worst, best, most likely', body: 'Think of the worst outcome, the best outcome, and the one most likely. The most likely is usually far kinder than the fear.' },
      { icon: ListChecks, label: 'Make it tiny', body: 'Shrink the task to a first step you could do in two minutes, like opening the document or writing one line.' },
      { icon: PenLine, label: 'Your brave step', body: 'What is the tiny step you will take now?', kind: 'write', field: 'step', placeholder: 'In the next ten minutes I will…' },
    ],
    finishLabel: 'I am ready to try', doneText: 'Trying while scared is what courage is. The outcome does not change that.',
  },
  'saying-no': {
    meta: { title: 'Struggling to say no', description: 'When you want to say no but feel you cannot: settle the guilt, check what you want and find kind words.' },
    momentId: 'saying-no', route: '/moments/saying-no', resumeTitle: 'Struggling to say no', toolType: 'saying_no_words',
    headingPlain: 'When you want', headingEmphasis: 'to say no',
    subtitle: 'You are allowed to protect your time and energy. A kind no is still kind.',
    howItWorks: 'Pausing before answering breaks the automatic yes. Having the words ready makes the no much easier to say.',
    steps: [
      { icon: Hand, label: 'Pause first', body: 'You do not have to answer straight away. Take one slow breath and notice what your body is telling you.' },
      { icon: Compass, label: 'What do you want?', body: 'If no one would be disappointed, what would you choose? That answer matters.' },
      { icon: MessageSquare, label: 'Pick your words', body: 'Try: "Thanks for asking, I can\'t this time." Or a smaller yes: "I can\'t do all of it, but I can do this part."' },
      { icon: PenLine, label: 'Write your reply', body: 'Write the words you will actually use.', kind: 'write', field: 'reply', placeholder: 'Thanks for thinking of me…' },
    ],
    finishLabel: 'I have my words', doneText: 'Each kind no makes room for the things you truly want to say yes to.',
  },
  'rest-guilt': {
    meta: { title: 'Guilty for resting', description: 'When you feel guilty for resting: let the guilt be there, remind yourself rest is a need, and rest properly.' },
    momentId: 'rest-guilt', route: '/moments/rest-guilt', resumeTitle: 'Guilty for resting', toolType: 'rest_guilt_permission',
    headingPlain: 'When resting', headingEmphasis: 'feels wrong',
    subtitle: 'Rest is not a reward for finishing everything. It is part of how you keep going.',
    howItWorks: 'Guilt about rest is a habit, not a fact. Noticing it and resting anyway teaches your mind that rest is safe.',
    steps: [
      { icon: Heart, label: 'Notice the guilt', body: 'Say: "I notice I feel guilty for resting." You do not need to fight it, just name it.' },
      { icon: Coffee, label: 'Choose real rest', body: 'Pick something that genuinely restores you: lying down, a cup of tea, music, sitting outside.' },
      { icon: Sun, label: 'Set a time', body: 'Give yourself a set rest time, like twenty minutes. The list will still be there afterwards.' },
      { icon: PenLine, label: 'Your permission', body: 'Write yourself permission to rest.', kind: 'write', field: 'permission', placeholder: 'I am allowed to rest because…' },
    ],
    finishLabel: 'I am going to rest', doneText: 'Resting while the guilt is there is how the guilt slowly gets quieter.',
  },
  'feeling-stuck': {
    meta: { title: 'Feeling stuck', description: 'When you feel stuck in life or in a task: get moving physically, see one option and take one small step.' },
    momentId: 'feeling-stuck', route: '/moments/feeling-stuck', resumeTitle: 'Feeling stuck', toolType: 'feeling_stuck_step',
    headingPlain: 'When you feel', headingEmphasis: 'stuck',
    subtitle: 'Feeling stuck rarely means you are. It usually means the next step is not clear yet.',
    howItWorks: 'Moving your body shifts your energy. Then you only need one possible step, not the whole answer.',
    steps: [
      { icon: Footprints, label: 'Move a little', body: 'Stand up, stretch your arms, or walk around the room for one minute.' },
      { icon: Compass, label: 'What matters here?', body: 'Think about what you actually care about in this situation. Not what you should want, what you do want.' },
      { icon: ListChecks, label: 'One possible step', body: 'Name one small thing you could try, even if you are not sure it is right. Movement creates clarity.' },
      { icon: PenLine, label: 'Your next step', body: 'Write the one step you could take this week.', kind: 'write', field: 'step', placeholder: 'This week I could…' },
    ],
    finishLabel: 'I have a next step', doneText: 'You do not have to know the whole way. One step is enough to get unstuck.',
  },
  'starting-again': {
    meta: { title: 'Starting again', description: 'After a setback: be kind to yourself, learn from what happened and restart smaller.' },
    momentId: 'starting-again', route: '/moments/starting-again', resumeTitle: 'Starting again', toolType: 'starting_again_plan',
    headingPlain: 'Starting', headingEmphasis: 'again',
    subtitle: 'A setback is not the end of your progress. It is part of it.',
    howItWorks: 'Kindness after a setback makes it more likely you will try again. Restarting smaller makes it more likely to last.',
    steps: [
      { icon: Heart, label: 'Be kind first', body: 'Place a hand on your chest and say: "This is hard, and I am still trying."' },
      { icon: Scale, label: 'Lapse, not collapse', body: 'One bad day or week does not erase what you have learned. Your progress is still there.' },
      { icon: Sprout, label: 'Restart smaller', body: 'Choose a smaller version of what you were doing. Two minutes counts.' },
      { icon: PenLine, label: 'What you learned', body: 'What made it harder, and what will you try differently?', kind: 'write', field: 'learned', placeholder: 'Next time I will…' },
    ],
    finishLabel: 'I am starting again', doneText: 'Starting again is a skill, and you just used it.',
  },
  'not-enough': {
    meta: { title: 'Not doing enough', description: 'When you feel you are not doing enough: see what you did do and decide what is enough for today.' },
    momentId: 'not-enough', route: '/moments/not-enough', resumeTitle: 'Not doing enough', toolType: 'not_enough_done_list',
    headingPlain: 'When it never feels', headingEmphasis: 'like enough',
    subtitle: 'The voice that says you are not doing enough rarely counts what you have done.',
    howItWorks: 'Noticing what you have done balances the list of what you have not. Deciding what is enough gives you a finish line.',
    steps: [
      { icon: Wind, label: 'Slow down', body: 'Take three long breaths out. You do not have to solve your whole list right now.' },
      { icon: ListChecks, label: 'Count what you did', body: 'Think of three things you have done today, including invisible ones like getting up or looking after someone.' },
      { icon: Scale, label: 'Set today\'s enough', body: 'Decide what would be enough for today. One or two things. The rest can wait.' },
      { icon: PenLine, label: 'Your done list', body: 'Write what you did today.', kind: 'write', field: 'done', placeholder: 'Today I…' },
    ],
    finishLabel: 'That is enough for today', doneText: 'You are doing more than the critical voice gives you credit for.',
  },
};

export function PressureMoment({ id }: { id: keyof typeof PRESSURE_MOMENTS }) {
  const { meta, ...props } = PRESSURE_MOMENTS[id];
  usePageMeta(meta);
  return <GuidedStepsMoment {...props} />;
}
