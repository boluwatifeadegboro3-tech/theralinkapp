/**
 * Exercises with their own working screen (a ladder, a timer, a thought
 * record) open on the same first page as the others: why it helps, a worked
 * example, and who should be careful. Shown through read().
 */
export interface ExerciseIntro {
  why: string;
  careful?: string;
  basis: string;
  example: { label: string; text: string }[];
}

export const EXERCISE_INTROS: Record<string, ExerciseIntro> = {
  'thought-challenge': {
    why: 'When you are anxious or low, the first thought that comes feels true. Looking at what supports it, and what does not, gives you a fairer one.',
    careful: 'If the thought is about ending your life, please use Get help now instead.',
    basis: 'Thought records, from cognitive behavioural therapy (CBT)',
    example: [
      { label: 'What happened', text: 'My friend did not reply all day.' },
      { label: 'The first thought', text: 'She is tired of me.' },
      { label: 'What supports it', text: 'She usually replies faster.' },
      { label: 'What does not', text: 'She started a new job on Monday. Last week she asked to meet.' },
      { label: 'A fairer thought', text: 'I do not know why yet. She may just be busy.' },
    ],
  },
  'exposure-ladder': {
    why: 'Fear shrinks when you meet it in small steps, often enough to learn that you can cope. You choose the steps and the order.',
    careful: 'Do this with a therapist if the fear comes from something traumatic. If you faint around blood or needles, ask a doctor or therapist first.',
    basis: 'Graded exposure, from cognitive behavioural therapy (CBT)',
    example: [
      { label: 'What I want', text: 'To eat in a restaurant with my family.' },
      { label: 'An easy step', text: 'Buy a coffee to take away.' },
      { label: 'A middle step', text: 'Sit in a quiet café for ten minutes with my brother.' },
      { label: 'A harder step', text: 'Have lunch in a busy place.' },
      { label: 'How I will do it', text: 'Each step several times, until it feels ordinary, before I move up.' },
    ],
  },
  'worry-tree': {
    why: 'Some worries are problems you can work on, and some are “what if” questions with no answer yet. They need different things from you.',
    basis: 'The worry tree, from CBT for worry',
    example: [
      { label: 'The worry', text: 'What if I lose my job?' },
      { label: 'Can I do something about it?', text: 'Partly. I can ask my manager how the team is doing.' },
      { label: 'What I will do', text: 'Ask on Tuesday.' },
      { label: 'The part I cannot change', text: 'What the company decides next year. I will let that part go for today.' },
    ],
  },
  'worry-time': {
    why: 'A worry is easier to put down when it has a time of its own. Many are smaller, or gone, by the time you get there.',
    basis: 'Worry postponement, from CBT for worry',
    example: [
      { label: 'My worry time', text: '5:30, at the kitchen table, for 15 minutes.' },
      { label: 'A worry at 11 in the morning', text: 'I wrote “boiler” on my list and went back to work.' },
      { label: 'At 5:30', text: 'Two of my four worries no longer mattered. I rang about the boiler.' },
    ],
  },
  'rumination-timer': {
    why: 'Going over something again and again feels like solving it, but it rarely ends by itself. An end time gives you a way out.',
    basis: 'Work on rumination, from cognitive behavioural therapy (CBT)',
    example: [
      { label: 'What I keep going over', text: 'What I said in the meeting.' },
      { label: 'When the time ended', text: 'I had thought the same three things. Nothing new had come.' },
      { label: 'What I did next', text: 'I stood up, opened the window and started dinner.' },
    ],
  },
  'behaviour-log': {
    why: 'When you feel low, it is hard to remember what helps. Noting how you feel before and after shows you which things are worth the effort.',
    careful: 'If you cannot look after yourself, or you do not want to be alive, please use Get help now instead.',
    basis: 'Behavioural activation, one of the treatments NICE recommends for depression',
    example: [
      { label: 'What I did', text: 'Walked to the shop instead of ordering.' },
      { label: 'Before', text: 'Heavy, no interest.' },
      { label: 'After', text: 'Still tired, but a little lighter.' },
      { label: 'What I learned', text: 'Going out early is easier than after lunch.' },
    ],
  },
};
