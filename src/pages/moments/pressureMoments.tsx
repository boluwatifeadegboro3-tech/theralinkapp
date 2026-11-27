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
  "disappointing-people": {
    meta: { title: "Scared of disappointing people", description: "When you fear letting someone down: calm the worry, check the facts and decide what is yours to carry." },
    momentId: "disappointing-people", route: '/moments/disappointing-people', resumeTitle: "Scared of disappointing people", toolType: "disappointing_people_check",
    headingPlain: "When you fear", headingEmphasis: "letting people down",
    subtitle: "Caring what people think shows you care about them. You can keep caring and still look after yourself.",
    howItWorks: "Slowing down shows the fear more clearly. Checking what is really expected stops you carrying more than is yours.",
    steps: [
      { icon: Wind, label: "Slow it down", body: "Breathe in for four and out for six, three times. Let your jaw and shoulders soften." },
      { icon: Scale, label: "What do they actually expect?", body: "Separate what this person has actually asked for from what you imagine they want. Often they expect much less." },
      { icon: Hand, label: "What is yours to carry?", body: "You are responsible for being honest and kind. You are not responsible for every feeling someone else has." },
      { icon: PenLine, label: "What you will do", body: "Write what you will do, based on what matters to you.", kind: 'write', field: "decision", placeholder: "I will\u2026" },
    ],
    finishLabel: "I know what I will do", doneText: "People who care about you can handle you being human. Disappointment is survivable, for both of you.",
  },
  "all-or-nothing": {
    meta: { title: "All-or-nothing thinking", description: "When it feels like perfect or pointless: notice the either-or thought and find a middle option you can actually do." },
    momentId: "all-or-nothing", route: '/moments/all-or-nothing', resumeTitle: "All-or-nothing thinking", toolType: "all_or_nothing_middle",
    headingPlain: "When it feels like", headingEmphasis: "all or nothing",
    subtitle: "Most of life happens in the middle. Partly done still counts.",
    howItWorks: "Naming the either-or thought loosens it. Picking a middle option gives you something real to do.",
    steps: [
      { icon: Wind, label: "Pause the spiral", body: "Take three slow breaths. Notice the words \"always\", \"never\", \"ruined\" or \"pointless\" in your head." },
      { icon: Scale, label: "Name both ends", body: "What would perfect look like? What would giving up look like? Say both out loud." },
      { icon: ListChecks, label: "Find the middle", body: "Pick something between the two: 50 percent, ten minutes, the first part only. Middle options are still progress." },
      { icon: PenLine, label: "Your middle option", body: "Write the middle version you will do.", kind: 'write', field: "middle", placeholder: "Instead of all or nothing, I will\u2026" },
    ],
    finishLabel: "I have a middle option", doneText: "Good enough, done today, beats perfect, done never.",
  },
  "too-hard-on-yourself": {
    meta: { title: "Being too hard on yourself", description: "When your inner critic is loud: soothe your body, notice the harsh words and reply as you would to a friend." },
    momentId: "too-hard-on-yourself", route: '/moments/too-hard-on-yourself', resumeTitle: "Being too hard on yourself", toolType: "self_kindness_reply",
    headingPlain: "When you are being", headingEmphasis: "hard on yourself",
    subtitle: "You would not talk to a friend this way. You deserve the same kindness.",
    howItWorks: "Soothing touch calms the stress response. Answering the critic like a friend builds a kinder inner voice over time.",
    steps: [
      { icon: Heart, label: "Soothing touch", body: "Place a hand on your chest or cheek. Feel the warmth for a few breaths." },
      { icon: MessageSquare, label: "Hear the critic", body: "Notice the exact words your inner critic is using. Would you say them to someone you love?" },
      { icon: Sprout, label: "What would a friend say?", body: "Imagine a good friend in your place. What would you tell them? Say it to yourself, slowly." },
      { icon: PenLine, label: "Your kinder words", body: "Write what you would say to a friend.", kind: 'write', field: "kindness", placeholder: "What I would say to a friend is\u2026" },
    ],
    finishLabel: "I said something kind", doneText: "Self-kindness is not letting yourself off the hook. It is what helps you keep going.",
  },
  "overthinking-exhaustion": {
    meta: { title: "Worn out from overthinking", description: "When overthinking has worn you out: move your attention into your body, park the thoughts and give your mind a rest." },
    momentId: "overthinking-exhaustion", route: '/moments/overthinking-exhaustion', resumeTitle: "Worn out from overthinking", toolType: "overthinking_rest",
    headingPlain: "When overthinking", headingEmphasis: "wears you out",
    subtitle: "Your mind is trying to solve something. It can have a rest and come back to it later.",
    howItWorks: "Moving attention to the senses gives the thinking part of the brain a break. Writing thoughts down tells the mind they are safe to put down.",
    steps: [
      { icon: Wind, label: "Into the body", body: "Breathe out longer than you breathe in, five times. Feel your feet on the floor." },
      { icon: Footprints, label: "Five things", body: "Name five things you can see, four you can hear and three you can feel." },
      { icon: ListChecks, label: "Is this solvable now?", body: "Ask: can I do anything about this today? If yes, choose one action. If not, it can wait." },
      { icon: PenLine, label: "Park it", body: "Write the thoughts down so your mind does not have to hold them.", kind: 'write', field: "parked", placeholder: "The thoughts I am putting down for now\u2026" },
    ],
    finishLabel: "I have put it down", doneText: "Thoughts will come back, and that is okay. You can put them down again.",
  },
  "control-everything": {
    meta: { title: "Trying to control everything", description: "When you feel you must control everything: settle your body, sort what is yours to control and choose one thing to let be." },
    momentId: "control-everything", route: '/moments/control-everything', resumeTitle: "Trying to control everything", toolType: "control_circle",
    headingPlain: "When you need", headingEmphasis: "to control everything",
    subtitle: "Wanting control often means you care and feel unsafe. You can focus on what is truly yours.",
    howItWorks: "Sorting what is in and out of your control puts energy where it can help. Letting go of one small thing practises trust.",
    steps: [
      { icon: Wind, label: "Unclench", body: "Breathe out slowly and release your hands, jaw and shoulders." },
      { icon: Scale, label: "Sort it", body: "Think of what is worrying you. Which parts can you control? Which parts depend on other people or chance?" },
      { icon: Hand, label: "Let one thing be", body: "Choose one thing you cannot control and say: \"I will let this be for now.\"" },
      { icon: PenLine, label: "What is yours", body: "Write the one part you can control and what you will do with it.", kind: 'write', field: "control", placeholder: "The part I can control is\u2026" },
    ],
    finishLabel: "I know what is mine", doneText: "Letting go of what is not yours leaves more energy for what is.",
  },
  "asking-for-help": {
    meta: { title: "Struggling to ask for help", description: "When asking for help feels hard: ease the shame, choose who to ask and find simple words to use." },
    momentId: "asking-for-help", route: '/moments/asking-for-help', resumeTitle: "Struggling to ask for help", toolType: "ask_for_help_words",
    headingPlain: "When it is hard", headingEmphasis: "to ask for help",
    subtitle: "Asking for help is a strength. Most people are glad to be asked.",
    howItWorks: "Noticing the beliefs that stop you asking makes them easier to question. Having the words ready makes asking much easier.",
    steps: [
      { icon: Heart, label: "Ease the shame", body: "Say to yourself: \"Everyone needs help sometimes. Needing it does not make me weak.\"" },
      { icon: Compass, label: "Who could you ask?", body: "Think of one person who is safe and kind: a friend, family member, colleague or your therapist." },
      { icon: MessageSquare, label: "Make it small", body: "Try: \"Could you help me with one thing?\" A small, clear ask is easier to say yes to." },
      { icon: PenLine, label: "Your words", body: "Write the message or words you could use.", kind: 'write', field: "ask", placeholder: "Hi, could you help me with\u2026" },
    ],
    finishLabel: "I have my words", doneText: "Letting people help you lets them care for you. That is connection, not weakness.",
  },
  "life-figured-out": {
    meta: { title: "Pressure to have life figured out", description: "When you feel you should have life figured out: ease the comparison, check what matters to you and choose one next step." },
    momentId: "life-figured-out", route: '/moments/life-figured-out', resumeTitle: "Pressure to have life figured out", toolType: "life_figured_out_values",
    headingPlain: "When you feel you should", headingEmphasis: "have it figured out",
    subtitle: "There is no deadline for your life. Most people are still working it out.",
    howItWorks: "Comparison measures your inside against other people's outside. Values give you a direction without needing the whole map.",
    steps: [
      { icon: Wind, label: "Step back", body: "Take three slow breaths. Notice whose timeline you are measuring yourself against." },
      { icon: Scale, label: "The full picture", body: "Remember that you only see the highlights of other people's lives, not their doubts and detours." },
      { icon: Compass, label: "What matters to you?", body: "Name one thing that genuinely matters to you, like learning, people, creativity or calm." },
      { icon: PenLine, label: "One next step", body: "Write one small step towards what matters to you.", kind: 'write', field: "step", placeholder: "One small step towards what matters is\u2026" },
    ],
    finishLabel: "I have a direction", doneText: "You do not need the whole map. Knowing your direction is enough for today.",
  },
};

export function PressureMoment({ id }: { id: keyof typeof PRESSURE_MOMENTS }) {
  const { meta, ...props } = PRESSURE_MOMENTS[id];
  usePageMeta(meta);
  return <GuidedStepsMoment {...props} />;
}
