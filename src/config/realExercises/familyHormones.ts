import { many, one, when, write, type RealExercise } from './types';

const PERINATAL = 'If you see or hear things others do not, feel strangely wide awake without sleep, or think of hurting yourself or your baby, get help now. It can be treated, and quickly.';

/** Pregnancy, new parents, caring for someone, the cycle and the menopause. */
export const FAMILY_HORMONE_EXERCISES: RealExercise[] = [
  {
    id: 'perinatal-worries',
    toolType: 'lib_perinatal_worries',
    why: 'Nearly all expectant and new parents worry, and many have thoughts that frighten them. Some worries need a midwife. Others need somebody to hold you. Sorting them makes the pile smaller.',
    scene: 'Sandra’s daughter is three weeks old and healthy. Sandra still gets up again and again at night to check that she is breathing.',
    careful: PERINATAL,
    basis: 'CBT, and NICE guidance on mental health around birth',
    ask: [
      [write('worry', 'Which worry is the loudest?', { eg: 'That she will stop breathing while I am asleep.' })],
      [one('kind', 'What does it need?', ['An answer from a professional', 'Something practical done', 'Somebody to listen', 'It keeps coming back, whatever I do'], { eg: 'It keeps coming back, whatever I do' })],
      [
        write('who', 'Who will you tell?', { hint: 'Midwife, health visitor, doctor, partner, friend.', eg: 'The health visitor on Thursday.' }),
        write('say', 'What will you say?', { eg: 'I get up ten times a night to see if she is breathing.' }),
      ],
    ],
    go: {
      title: 'Not alone with it',
      rows: [
        { label: 'Your worry', from: 'worry' },
        { label: 'You will tell', from: 'who' },
        { label: 'You will say', from: 'say' },
        { label: 'If you are ashamed', text: 'Midwives and health visitors hear this every week. Asking for help is a sign that you are looking after your baby.' },
      ],
      askInDays: 3,
    },
    after: [[
      one('was', 'How is the worry now?', ['Smaller', 'The same', 'Bigger', 'I have not told anyone yet'], { eg: 'Smaller' }),
      write('noticed', 'What helped?', { optional: true, eg: 'She said she had done exactly the same with her first.' }),
    ]],
    found: {
      title: 'Your worry',
      rows: [
        { label: 'Your worry', from: 'worry' },
        { label: 'How it is now', from: 'was' },
        { label: 'What helped', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep telling somebody. A worry that has been said out loud finds it harder to grow.',
          'Tell them again, and say that it has not got better. You may ask, “Is there somebody who specialises in this?”',
          'See your doctor or midwife this week, and take this page with you. This is common, and there is good treatment.',
          'It can also be a message. “I am not doing so well. Can you ring me?” is enough.',
        ],
      },
    },
  },
  {
    id: 'birth-reflection',
    toolType: 'lib_birth_reflection',
    why: '“The main thing is that the baby is healthy.” No. You were there as well. If the birth was different from what you had hoped, you are allowed to look at it, a little at a time.',
    scene: 'Nele’s son was born by emergency operation four months ago. Everyone says that it all went well, and she still has questions.',
    careful: 'If pictures of the birth come back by themselves, or you avoid everything to do with it, do not do this alone. It may be birth trauma, and there is good therapy for it.',
    basis: 'Birth reflections, and support after a hard birth',
    ask: [
      [one('now', 'How is it to think about it?', ['It is all right', 'Hard, but possible', 'It overwhelms me'], { hint: 'If it overwhelms you, stop here, and call someone.', eg: 'Hard, but possible' })],
      [
        write('missing', 'What were you missing?', { eg: 'That somebody told me what was happening.' }),
        write('did', 'What did you do that took strength?', { eg: 'I asked for him three times until they put him on me.' }),
      ],
      [write('ask', 'What would you still like to know, or to say?', { tip: 'You can ask the hospital to go through your notes with you.', eg: 'Why did it suddenly have to go so fast?' })],
    ],
    go: {
      title: 'What you can do with it',
      rows: [
        { label: 'What you were missing', from: 'missing' },
        { label: 'What took strength', from: 'did' },
        { label: 'Still open', from: 'ask' },
        { label: 'You can say', text: '“I would like to talk about my birth, and go through the notes with somebody.” Many hospitals offer this, also months later.' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'What has happened since?', ['I talked about it', 'I asked the hospital', 'Nothing yet', 'It has got harder'], { eg: 'I asked the hospital' }),
      write('noticed', 'How was that?', { optional: true, eg: 'There were eleven minutes that I did not know anything about.' }),
    ]],
    found: {
      title: 'Your birth, too',
      rows: [
        { label: 'What took strength', from: 'did' },
        { label: 'What happened since', from: 'was' },
        { label: 'How it was', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Good. You do not have to tell everything at once. It may come in pieces.',
          'Write down your questions beforehand, and take somebody with you to the talk.',
          'There is no hurry. It will still be possible in six months.',
          'Then that was too much on your own. Please talk to your doctor or midwife this week, and tell them that it keeps coming back.',
        ],
      },
    },
  },
  {
    id: 'newborn-night-plan',
    toolType: 'lib_newborn_night_plan',
    why: 'At three in the morning nobody can negotiate fairly. So do it in the daytime. The aim is not a perfect night. It is that each of you gets one longer piece of sleep.',
    scene: 'Lisa and Theo have a baby who wakes every two hours. At three in the morning they argue about whose turn it is.',
    careful: 'Do not fall asleep with the baby on a sofa or in an armchair. If you cannot sleep even when the baby is asleep, tell your doctor or midwife soon.',
    basis: 'Sleep and mental health after a birth',
    ask: [
      [
        write('hard', 'When is it worst at night?', { eg: 'Between one and four.' }),
        write('who', 'Who could take over something?', { hint: 'If you are on your own: who could come in the daytime?', eg: 'Theo until one. Mum on Wednesday morning.' }),
      ],
      [
        write('block', 'When will you get your longer piece of sleep?', { eg: 'Nine until one. In the other room, with earplugs.' }),
        write('leave', 'What will you leave undone for that?', { eg: 'The kitchen. The thank-you cards.' }),
      ],
    ],
    go: {
      title: 'Tonight',
      rows: [
        { label: 'Your piece of sleep', from: 'block' },
        { label: 'Who takes over', from: 'who' },
        { label: 'Stays undone', from: 'leave' },
        { label: 'If you cannot go on', text: 'Put the baby down safely on their back in the cot, go out of the room, and breathe. Crying for a few minutes does no harm. Shaking does.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did you get your piece of sleep?', ['Yes', 'Part of it', 'No'], { eg: 'Part of it' }),
      write('noticed', 'What would you change?', { optional: true, eg: 'He has to bring the bottle up before nine.' }),
    ]],
    found: {
      title: 'Last night',
      rows: [
        { label: 'Your piece of sleep', from: 'block' },
        { label: 'Did you get it?', from: 'was' },
        { label: 'What you would change', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'The same again tonight. Keep it until something changes, because it will.',
          'Change only one thing, and try again tonight.',
          'Then you need more hands. Ask one person today for one definite time. If nobody is there, tell your health visitor. That is what they are for.',
        ],
      },
    },
  },
  {
    id: 'caring-short-break',
    toolType: 'lib_caring_short_break',
    why: 'You wait until there is time for a break. There never is. A break when you care for someone has to be organised like an operation, and you may do that without feeling guilty.',
    scene: 'Monika cares for her husband, and has not been out on her own since spring. Her neighbour has offered twice to sit with him.',
    basis: 'Support for carers',
    ask: [
      [write('want', 'What would you do with one free hour?', { hint: 'Not the shopping.', eg: 'Sit in the café, and nobody calls my name.' })],
      [
        write('who', 'Who could be there during that time?', { eg: 'Mrs Osei from next door. She has offered twice.' }),
        write('know', 'What does this person have to know?', { eg: 'Where the tablets are. That he likes the radio.' }),
      ],
      [when('when', 'When will you go?')],
    ],
    go: {
      title: 'Your hour',
      rows: [
        { label: 'You will', from: 'want' },
        { label: 'In the meantime', from: 'who' },
        { label: 'What they have to know', from: 'know' },
        { label: 'Guilt', text: 'It will probably come along. Let it sit at the next table.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('was', 'Did you go?', ['Yes', 'For a shorter time', 'No'], { eg: 'Yes' }),
      write('noticed', 'How was it, and how did it go at home?', { optional: true, eg: 'I looked at the clock all the time. They had been singing.' }),
    ]],
    found: {
      title: 'Your hour',
      rows: [
        { label: 'What you wanted', from: 'want' },
        { label: 'Did you go?', from: 'was' },
        { label: 'How it was', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Make it a fixed time, the same every week. Then you do not have to ask each time.',
          'Shorter also counts. Next time a quarter of an hour longer.',
          'What stood in the way: nobody there, or your conscience? If nobody is there, ask your doctor or council about respite care.',
        ],
      },
    },
  },
  {
    id: 'carer-load',
    toolType: 'carer_load',
    why: 'You do so much that you can no longer see how much it is. When it is written down, you see two things: that you are not exaggerating, and what somebody else could do.',
    scene: 'Silvia looks after her mother, and says that she is “just helping a bit”. Her brother believes it, because she has never told him anything else.',
    careful: 'If you are afraid you might hurt the person you care for, or yourself, call someone today. That happens to exhausted people, and there is help.',
    basis: 'Support for carers',
    ask: [
      [write('all', 'What did you do for this person yesterday?', { hint: 'The small things too: thinking of things, being on call, being cheerful.', eg: 'Washed, cooked, tablets, rang the pharmacy twice, up at three, laughed.' })],
      [
        write('heavy', 'What costs you the most?', { eg: 'The nights.' }),
        write('give', 'What does it not have to be you for?', { eg: 'The pharmacy. The washing.' }),
      ],
      [
        write('who', 'Who will you ask, and for what exactly?', { tip: '“Could you fetch the tablets every Friday?”, and not “Could you help a bit?”', eg: 'My brother. Pharmacy, every Friday, until Easter.' }),
      ],
    ],
    go: {
      title: 'One thing less',
      rows: [
        { label: 'What costs the most', from: 'heavy' },
        { label: 'It need not be you', from: 'give' },
        { label: 'You will ask', from: 'who' },
        { label: 'Your right', text: 'In many places carers can have their own needs assessed. Ask your doctor or council about a carer’s assessment.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'Is somebody taking something off you?', ['Yes', 'Perhaps', 'No'], { eg: 'Yes' }),
      write('noticed', 'How was it to ask?', { optional: true, eg: 'He said, “Why did you never say anything?” I laughed, and then I nearly cried.' }),
    ]],
    found: {
      title: 'One thing less',
      rows: [
        { label: 'You asked', from: 'who' },
        { label: 'Is somebody taking it?', from: 'was' },
        { label: 'How it was', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Let them do it their way, even if it is not your way. Then choose the next thing.',
          'Ask for a yes or a no by a definite day. “Perhaps” stays with you.',
          'That is bitter. Then it has to come from outside. Tell your doctor exactly what you do every day. Show them this page.',
        ],
      },
    },
  },
  {
    id: 'hormones-pattern',
    toolType: 'lib_hormones_pattern',
    why: 'Once a month everything seems hopeless, and a few days later you wonder what was wrong with you. If you see the pattern, you still have the bad days, but you no longer believe everything they say.',
    scene: 'Every month there are days when Franziska wants to leave everything behind. A week later she does not understand what came over her.',
    careful: 'If you think of ending your life on those days, that is an emergency, even if you know it will pass. Get help now, and tell your doctor. It can be treated.',
    basis: 'Tracking symptoms over the cycle',
    ask: [
      [many('signs', 'What changes before your period, or at certain times?', ['Low mood', 'Anger', 'Anxiety', 'Crying', 'Exhaustion', 'Sleep', 'Pain', 'Appetite'], { eg: 'Anger' })],
      [
        write('when', 'When does it begin, and when does it go away?', { eg: 'About ten days before. It goes on the second day of bleeding.' }),
        write('thought', 'What do you typically think then?', { eg: 'That I have to leave my husband and move to Norway.' }),
      ],
      [write('wait', 'What will you not decide on those days?', { eg: 'Whether to leave him. Whether to move away.' })],
    ],
    found: {
      title: 'Your pattern',
      rows: [
        { label: 'What changes', from: 'signs' },
        { label: 'When', from: 'when' },
        { label: 'What you think then', from: 'thought' },
        { label: 'You will not decide', from: 'wait' },
      ],
      next: { texts: ['Write a short note every day for two cycles, with “Cycle and mood diary”. Doctors need exactly that to tell PMS, PMDD and other causes apart.'] },
    },
  },
  {
    id: 'cycle-mood-diary',
    toolType: 'cycle_mood_diary',
    why: 'Looking back, everything gets mixed up. One line a day over two cycles shows whether it has to do with your cycle. It is also the best thing that you can take to an appointment.',
    scene: 'Toni often feels irritable, and wants to know if it has to do with their cycle. The doctor asked for notes, so Toni writes a line a day.',
    careful: 'If you think of ending your life, get help now, and do not wait until the diary is finished.',
    basis: 'Daily symptom diary for PMS and PMDD',
    ask: [
      [one('phase', 'Where are you in your cycle?', ['Bleeding', 'The week after', 'In the middle', 'The week before', 'I do not know', 'No cycle at the moment'], { eg: 'The week before' })],
      [
        many('mood', 'How was today?', ['Calm', 'Cheerful', 'Low', 'Irritable', 'Anxious', 'Exhausted', 'Pain'], { eg: 'Irritable' }),
        write('life', 'How did it affect your day?', { eg: 'Shouted at the printer. Cancelled dinner.' }),
      ],
    ],
    found: {
      title: 'Today',
      rows: [
        { label: 'In your cycle', from: 'phase' },
        { label: 'How it was', from: 'mood' },
        { label: 'Your day', from: 'life' },
      ],
      next: { texts: ['Again tomorrow, at the same time if possible. The good days are as important as the bad ones, because only then can you see the pattern.'] },
    },
  },
  {
    id: 'hormones-hard-days',
    toolType: 'lib_hormones_hard_days',
    why: 'You know roughly when they will come. So you can prepare for them, the way you put a shovel by the door before it snows.',
    scene: 'Kathrin knows that the days before her period will be hard. This month a difficult talk and a visit are planned for exactly that weekend.',
    careful: 'If the days are so dark that you do not want to live, do not only plan for them. Tell your doctor, and use Get help now.',
    basis: 'Planning around symptoms',
    ask: [
      [write('when', 'When do you expect the next hard days?', { eg: 'From the twelfth, roughly.' })],
      [
        write('less', 'What can you move, or make smaller?', { eg: 'The talk with my boss. No visitors that weekend.' }),
        write('ready', 'What will you get ready?', { eg: 'Soup in the freezer. Heat pad. The good series.' }),
      ],
      [write('tell', 'Who should know, and what should they do?', { tip: 'Tell them now, while you are well.', eg: 'Jas. Not ask if it is “that time”. Bring tea.' })],
    ],
    go: {
      title: 'Ready for it',
      rows: [
        { label: 'You expect it', from: 'when' },
        { label: 'Smaller', from: 'less' },
        { label: 'Ready', from: 'ready' },
        { label: 'Who knows', from: 'tell' },
      ],
      askInDays: 14,
    },
    after: [[
      one('was', 'How were the days?', ['Easier than usual', 'As always', 'Worse', 'They have not come yet'], { eg: 'Easier than usual' }),
      write('noticed', 'What helped most?', { optional: true, eg: 'That there was nothing in the diary on Saturday.' }),
    ]],
    found: {
      title: 'Your hard days',
      rows: [
        { label: 'What you got ready', from: 'ready' },
        { label: 'How they were', from: 'was' },
        { label: 'What helped most', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Do the same for next month, and put it in your diary now.',
          'Planning alone is not enough then. Talk to your doctor about treatment. There are several.',
          'Make an appointment this week, and say exactly how bad it gets. You do not have to put up with that every month.',
          'Then you are prepared. Look at this page again when it starts.',
        ],
      },
    },
  },
  {
    id: 'menopause-talk',
    toolType: 'lib_menopause_talk',
    why: 'You wake up soaked at four, lose words in the middle of a sentence, and think you are going mad. It could be the menopause. It often begins in the forties, and sometimes earlier. A good conversation about it can change a lot.',
    scene: 'Annette is forty-eight, and sleeps badly. She forgets names in meetings, and has begun to be afraid of them.',
    careful: 'Bleeding after the menopause, or very heavy bleeding, needs a doctor soon.',
    basis: 'NICE guideline on the menopause',
    ask: [
      [many('signs', 'What have you noticed?', ['Hot flushes', 'Poor sleep', 'Low mood', 'Anxiety', 'Foggy head', 'Changed periods', 'Pain during sex', 'Aching joints'], { eg: 'Poor sleep' })],
      [
        write('worst', 'What makes your life hardest?', { eg: 'I forget names at work, and I am scared of meetings.' }),
        write('want', 'What do you want from the conversation?', { eg: 'To know if hormones are an option for me.' }),
      ],
      [write('who', 'Who will you talk to first?', { hint: 'Doctor, partner, manager, friend.', eg: 'My doctor. Then Carl.' })],
    ],
    go: {
      title: 'How you can begin',
      rows: [
        { label: 'You can say', text: '“I think I may be going through the menopause. This is what I have noticed, and this is what is hardest.”' },
        { label: 'What is hardest', from: 'worst' },
        { label: 'What you want', from: 'want' },
        { label: 'With', from: 'who' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'How did it go?', ['I was taken seriously', 'Not really', 'I have not talked yet'], { eg: 'I was taken seriously' }),
      write('noticed', 'What will happen now?', { optional: true, eg: 'I am trying it for three months, and going back in March.' }),
    ]],
    found: {
      title: 'Your conversation',
      rows: [
        { label: 'What you wanted', from: 'want' },
        { label: 'How it went', from: 'was' },
        { label: 'What happens now', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write down for a few weeks what changes, and go to the next appointment with that.',
          'Go to someone else. You may ask, “Is there a doctor here who knows about the menopause?” Hormones, CBT and other treatments can all be discussed.',
          'Start with the easiest person. Saying the word once makes the second time easier.',
        ],
      },
    },
  },
];
