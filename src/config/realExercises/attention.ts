import { many, one, when, write, type RealExercise } from './types';

/** ADHD, autism, sensory needs and energy. */
export const ATTENTION_EXERCISES: RealExercise[] = [
  {
    id: 'adhd-day-setup',
    toolType: 'adhd_day_setup',
    why: 'You do not have too little willpower. Your brain simply starts when something is new, urgent or interesting, and not because it is on a list. So build the day in a way that starting becomes easier.',
    scene: 'Mika has had a form for the landlord lying around for weeks. Every day it is on the list, and every day something else is done instead.',
    basis: 'CBT for adult ADHD',
    ask: [
      [
        write('one', 'What is the one thing that matters today?', { eg: 'The form for the landlord.' }),
        write('tiny', 'What is the first movement of your hand?', { tip: 'So small that it is silly.', eg: 'Open the folder and lay it on the table.' }),
      ],
      [many('start', 'What helps you to begin?', ['Somebody beside me or on the phone', 'Music', 'A timer', 'A different place', 'Moving first', 'A small reward afterwards'], { eg: 'Somebody beside me or on the phone' })],
      [
        when('when', 'When will you begin?'),
        write('lost', 'And if the day runs away from you?', { eg: 'Start again after lunch, as if it were morning.' }),
      ],
    ],
    go: {
      title: 'Today, one thing',
      rows: [
        { label: 'The one thing', from: 'one' },
        { label: 'First movement', from: 'tiny' },
        { label: 'What helps', from: 'start' },
        { label: 'If the day runs away', from: 'lost' },
      ],
      askAfter: 60,
    },
    after: [[
      one('was', 'How did it go?', ['Done', 'Begun', 'Did something else', 'Not at all'], { eg: 'Begun' }),
      write('noticed', 'What got you going, or stopped you?', { optional: true, eg: 'Pia was on the phone, folding washing. That was enough.' }),
    ]],
    found: {
      title: 'Your one thing',
      rows: [
        { label: 'The one thing', from: 'one' },
        { label: 'How it went', from: 'was' },
        { label: 'What got you going', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write down what helped. Use it again tomorrow, until it wears off. Then change it. That is normal.',
          'Begun is the hard part. Put it somewhere you can see it, with the next movement on a note.',
          'It happens. Was the other thing more interesting, or easier to start? Take what it had, and add it to this one.',
          'Then the first movement was still too big, or you needed somebody beside you. Change that, and not yourself.',
        ],
      },
    },
  },
  {
    id: 'nd-task-start',
    toolType: 'lib_nd_task_start',
    why: 'You want to, and you cannot. You sit there and shout at yourself inside, and your body does not move. This is not laziness. Get in by another door.',
    scene: 'Charlie has wanted to have a shower since this morning. They are sitting on the edge of the bed, and it does not happen.',
    basis: 'Support for executive function',
    ask: [
      [
        write('task', 'What are you stuck on?', { eg: 'Having a shower.' }),
        one('why', 'What makes it so hard?', ['Too many steps', 'Unclear how it goes', 'It feels horrible', 'I cannot stop what I am doing'], { own: true, eg: 'Too many steps' }),
      ],
      [
        write('body', 'What can your body do without your head?', { tip: 'Stand up. Put a sock on. Turn on the tap.', eg: 'Turn the water on. Go out again if I like.' }),
        write('nice', 'What would make it less horrible?', { eg: 'Warm towel, loud podcast, lights off.' }),
      ],
    ],
    go: {
      title: 'In by another door',
      rows: [
        { label: 'Your body begins with', from: 'body' },
        { label: 'Less horrible', from: 'nice' },
        { label: 'You may stop', text: 'After two minutes you may stop. Really. If you know that, you get in more easily.' },
      ],
      askInDays: 1,
    },
    after: [[
      one('was', 'Did it get you moving?', ['Yes', 'For a short time', 'No'], { eg: 'Yes' }),
      write('noticed', 'What made the difference?', { optional: true, eg: 'The podcast. I had to know how it ended.' }),
    ]],
    found: {
      title: 'Your way in',
      rows: [
        { label: 'You were stuck on', from: 'task' },
        { label: 'Did it work?', from: 'was' },
        { label: 'What made the difference', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Write this way in on a note, and stick it where you usually get stuck.',
          'Good. Next time add somebody who is there while you do it, even just on the phone.',
          'Are you hungry, tired or overwhelmed? Look after that first. If you get stuck like this every day, talk to a doctor.',
        ],
      },
    },
  },
  {
    id: 'nd-energy-budget',
    toolType: 'lib_nd_energy_budget',
    why: 'Things that cost others nothing can cost you half a day: small talk, neon lights, a changed plan. If you know your own prices, you do not have to wonder in the evening where all the energy went.',
    scene: 'Anton gets on well at work, and comes home with nothing left. On Saturday there is a big family dinner as well.',
    basis: 'Energy accounting, used by many autistic people',
    ask: [
      [write('cost', 'What costs you more than others think?', { eg: 'Open-plan office. Phone calls. Choosing in the supermarket.' })],
      [write('give', 'What gives you energy back?', { tip: 'It may look strange to others.', eg: 'Sorting my stamps. The same film again. Being alone in the dark.' })],
      [
        write('big', 'What expensive thing is coming up this week?', { eg: 'Family dinner on Saturday.' }),
        write('plan', 'What will you put before and after it?', { eg: 'Nothing on Saturday morning. Sunday: stamps.' }),
      ],
    ],
    go: {
      title: 'So that it adds up',
      rows: [
        { label: 'Expensive', from: 'big' },
        { label: 'Before and after', from: 'plan' },
        { label: 'What gives energy back', from: 'give' },
      ],
      askInDays: 6,
    },
    after: [[
      one('was', 'Did it add up?', ['Yes', 'Just about', 'No'], { eg: 'Just about' }),
      write('noticed', 'What was more expensive or cheaper than you thought?', { optional: true, eg: 'The dinner was all right. The train was terrible.' }),
    ]],
    found: {
      title: 'Your prices',
      rows: [
        { label: 'Expensive', from: 'cost' },
        { label: 'Did it add up?', from: 'was' },
        { label: 'What you learned', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Put rest around expensive things in your diary from now on, straight away when you say yes.',
          'Then plan a bit more air next time. “Just about” does not work for weeks on end.',
          'What could you cancel or make smaller without anything bad happening? If you have been overdrawn for months, look at “After a shutdown”.',
        ],
      },
    },
  },
  {
    id: 'energy-and-masking',
    toolType: 'energy_and_masking',
    why: 'You copy how the others laugh, you count how long you look at someone, and you sit on your hands. It works. And in the evening you are finished. You do not have to drop the mask everywhere. One place is enough for a start.',
    scene: 'Ellen laughs along at lunch, although the noise hurts her. In the evening her jaw aches, and she cannot speak to anyone.',
    careful: 'Sometimes masking protects you, for example from discrimination. Only be freer where it is safe.',
    basis: 'Research on masking and autistic burnout',
    ask: [
      [write('hide', 'What do you hide or act out?', { eg: 'That noise hurts. I smile, and my jaw aches.' })],
      [
        write('where', 'Where does it cost you most?', { eg: 'At lunch with the team.' }),
        write('safe', 'With whom could you be a bit freer?', { eg: 'With Robin. He walks up and down when he is thinking.' }),
      ],
      [write('let', 'What will you allow yourself there?', { eg: 'Wear my headphones, and not explain it.' })],
    ],
    go: {
      title: 'A place without a mask',
      rows: [
        { label: 'With', from: 'safe' },
        { label: 'You will allow yourself', from: 'let' },
        { label: 'You need not explain', text: '“It is easier for me like this” is a whole explanation.' },
      ],
      askInDays: 5,
    },
    after: [[
      one('was', 'How was it?', ['It did me good', 'Strange, but all right', 'It did not feel safe'], { eg: 'Strange, but all right' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'Robin took out his own headphones.' }),
    ]],
    found: {
      title: 'Without the mask',
      rows: [
        { label: 'You allowed yourself', from: 'let' },
        { label: 'How it was', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Make this a fixed place in your week. That is where you recharge.',
          'It is unfamiliar after so many years. Do the same again before you go further.',
          'Then listen to that. Look for people who are like you, online or in a group. It is often easier there.',
        ],
      },
    },
  },
  {
    id: 'nd-sensory-plan',
    toolType: 'lib_nd_sensory_plan',
    why: 'If the light is too bright and the fridge too loud, you use up energy all the time without noticing it. Often a small thing helps, such as sunglasses, a different seat, or leaving earlier.',
    scene: 'For Jonathan, shopping is the worst part of the week. The supermarket is so loud that he often leaves with half of what he needed.',
    basis: 'Sensory support in autism and ADHD',
    ask: [
      [
        write('place', 'Which place is too much for you?', { eg: 'The supermarket.' }),
        many('what', 'What is it there?', ['Noise', 'Light', 'Smells', 'Crowds', 'Touch', 'Too much to look at'], { eg: 'Noise' }),
      ],
      [
        write('take', 'What will you take with you, or change?', { eg: 'Headphones. Go at eight in the evening. List in the order of the shelves.' }),
        write('out', 'What is your way out?', { tip: 'You are allowed to leave, even with a half-full basket.', eg: 'The bench by the bottle bank.' }),
      ],
    ],
    go: {
      title: 'Your plan for there',
      rows: [
        { label: 'Where', from: 'place' },
        { label: 'You will take or change', from: 'take' },
        { label: 'Your way out', from: 'out' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'How was it there?', ['Easier', 'Not much different', 'I have not been there yet'], { eg: 'Easier' }),
      write('noticed', 'What helped most?', { optional: true, eg: 'Eight in the evening. They turn half the lights off.' }),
    ]],
    found: {
      title: 'Your plan',
      rows: [
        { label: 'You took or changed', from: 'take' },
        { label: 'How it was', from: 'was' },
        { label: 'What helped most', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Pack a small bag with what helps, and leave it by the door.',
          'Change just one thing next time: the time of day, the noise or the length. Or let it be delivered. That is not giving up.',
          'That is fine. The plan is waiting. Take it with you when you go.',
        ],
      },
    },
  },
  {
    id: 'sensory-profile',
    toolType: 'sensory_profile',
    why: 'Too loud for you, too quiet for somebody else. Some seek strong sensations, and others flee from them, and many do both. If you know your own mixture, you can explain it and set your life up around it.',
    scene: 'Ronja gets cross when somebody strokes her arm, but she loves a firm hug. She wants to be able to explain that to others.',
    basis: 'Sensory support in autism and ADHD',
    ask: [
      [write('much', 'What do you find hard to bear?', { hint: 'Sounds, light, fabrics, smells, tastes, being touched.', eg: 'Labels in jumpers. Cutlery on plates. Being touched lightly.' })],
      [write('need', 'What do you like a lot of?', { hint: 'Pressure, movement, warmth, rhythm, a certain taste.', eg: 'A heavy blanket. Rocking. Very sour things.' })],
      [
        write('sign', 'How do you notice that it is getting too much?', { eg: 'I get cross, and I do not know why.' }),
        write('tell', 'What should others know about it?', { eg: 'Hug me properly or not at all.' }),
      ],
    ],
    found: {
      title: 'Your senses',
      rows: [
        { label: 'Hard to bear', from: 'much' },
        { label: 'You like a lot of', from: 'need' },
        { label: 'It is getting too much when', from: 'sign' },
        { label: 'Others should know', from: 'tell' },
      ],
      next: { texts: ['Change one thing at home this week, such as cutting out labels or a lamp instead of the ceiling light. Show this page to somebody who lives or works with you.'] },
    },
  },
  {
    id: 'neuro-after-shutdown',
    toolType: 'lib_neuro_after_shutdown',
    why: 'After a meltdown or a shutdown you often feel empty and ashamed. It was not a tantrum. It was a nervous system that had too much. Now is the time for rest, and the questions come later.',
    scene: 'Ari’s train was changed, there was no time for lunch, and then the fire alarm went off. At home Ari could not speak any more.',
    careful: 'If you cannot do everyday things any more for weeks, or do not want to live, talk to a doctor soon. If you are in danger, use Get help now.',
    basis: 'Research on autistic burnout',
    ask: [
      [many('now', 'What do you need now?', ['Quiet', 'Dark', 'Weight or warmth', 'To move or rock', 'Something to drink', 'No words', 'Somebody close by'], { eg: 'No words' })],
      [write('off', 'What can be cancelled today?', { tip: 'A message with three words is enough.', eg: 'The phone call with Mum. “Not today, tomorrow.”' })],
      [write('before', 'What came together beforehand?', { hint: 'Only if you feel up to it.', optional: true, eg: 'Changed train, no lunch, fire alarm.' })],
    ],
    go: {
      title: 'Just rest',
      rows: [
        { label: 'You need', from: 'now' },
        { label: 'Cancelled', from: 'off' },
        { label: 'What came together', from: 'before' },
        { label: 'It takes time', text: 'It can be hours, and it can be days. You do not have to make up for it.' },
      ],
      askInDays: 2,
    },
    after: [[
      one('was', 'How are you now?', ['Back again', 'Slowly getting there', 'Still empty'], { eg: 'Slowly getting there' }),
      write('noticed', 'What would have helped earlier?', { optional: true, eg: 'Going home after the fire alarm, and not back in.' }),
    ]],
    found: {
      title: 'After the shutdown',
      rows: [
        { label: 'What you needed', from: 'now' },
        { label: 'How you are now', from: 'was' },
        { label: 'What would have helped earlier', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Tell one person what your first sign is, and what they can do then.',
          'Keep the next days empty. Only go back to half.',
          'If it has been like this for longer, it may be burnout or depression. Talk to a doctor, best of all one who knows about autism or ADHD.',
        ],
      },
    },
  },
  {
    id: 'neuro-explain',
    toolType: 'lib_neuro_explain',
    why: 'You do not have to hand over a diagnosis or your life story. Mostly the other person only needs to know two things: what it is like, and what they can do.',
    scene: 'When Sanne is overwhelmed, she does not say anything. Her flatmate thinks that she is angry with him.',
    basis: 'Self-advocacy',
    ask: [
      [
        write('who', 'Who would you like to explain it to?', { eg: 'My flatmate.' }),
        write('what', 'What do they misunderstand?', { eg: 'That I am angry when I do not say anything.' }),
      ],
      [
        write('like', 'What is it really like?', { tip: 'In one sentence, with a picture.', eg: 'Like forty tabs open, and one of them is playing music.' }),
        write('want', 'What should they do?', { eg: 'Write to me, and not call through the door.' }),
      ],
    ],
    go: {
      title: 'You can say it like this',
      rows: [
        { label: 'To', from: 'who' },
        { label: 'It is not', from: 'what' },
        { label: 'For me it is', from: 'like' },
        { label: 'It helps if you', from: 'want' },
      ],
      askInDays: 4,
    },
    after: [[
      one('was', 'How did they react?', ['With understanding', 'They did not get it', 'I have not said it yet'], { eg: 'With understanding' }),
      write('noticed', 'What has changed?', { optional: true, eg: 'There are notes on the fridge now. With drawings.' }),
    ]],
    found: {
      title: 'What you explained',
      rows: [
        { label: 'For you it is', from: 'like' },
        { label: 'How they reacted', from: 'was' },
        { label: 'What has changed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Ask them now what is hard for them with you. Then it goes both ways.',
          'Leave out the explanation, and only say what they should do. That is often enough.',
          'You can also send it, or show them this page. You do not have to say it to their face.',
        ],
      },
    },
  },
  {
    id: 'adjustments-plan',
    toolType: 'adjustments_plan',
    why: 'You use half your strength to act as if you could work the way that others do. An adjustment is not a favour. In many countries you have a right to it.',
    scene: 'Magnus is good at his job, but he forgets what is only said out loud. He does things twice, and stays late to hide it.',
    basis: 'Reasonable adjustments at work and in study',
    ask: [
      [
        write('hard', 'What is hard for you at work or in your studies?', { eg: 'I forget whatever is only said out loud.' }),
        write('result', 'What does that lead to?', { eg: 'I do things twice, and I stay until seven.' }),
      ],
      [
        write('need', 'What would solve it?', { hint: 'Quiet place, written instructions, flexible times, breaks, headphones, more time.', eg: 'A short email after each meeting, with what I am to do.' }),
        write('who', 'Who will you ask?', { eg: 'My team leader, on Monday.' }),
      ],
    ],
    go: {
      title: 'Ask for it like this',
      rows: [
        { label: 'You can say', text: '“I would like to work well. This gets in the way, and this would help. Can we try it for four weeks?”' },
        { label: 'What gets in the way', from: 'hard' },
        { label: 'What would help', from: 'need' },
        { label: 'You will ask', from: 'who' },
      ],
      askInDays: 7,
    },
    after: [[
      one('was', 'What was the answer?', ['Yes', 'Something else instead', 'No', 'I have not asked yet'], { eg: 'Yes' }),
      write('noticed', 'What was agreed?', { optional: true, eg: 'Four weeks on trial. She does it for everyone now.' }),
    ]],
    found: {
      title: 'Your adjustment',
      rows: [
        { label: 'You asked for', from: 'need' },
        { label: 'The answer', from: 'was' },
        { label: 'What was agreed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Confirm it in a short email, and put a date in the diary to look at it again.',
          'Try it. If it does not solve the problem, say so, with an example.',
          'Ask for the reason in writing. Get advice from a union, a disability organisation or your student services.',
          'You can also send it by email. Then you have it in writing straight away.',
        ],
      },
    },
  },
];
