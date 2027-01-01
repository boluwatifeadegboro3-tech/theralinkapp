import { HOW_IT_WENT, many, one, when, write, type RealExercise } from './types';

const SURE = ['A little', 'Half and half', 'Very sure'];
const SURE_NOW = ['Not at all', 'A little', 'Half and half', 'Very sure'];
const TEST_NEXT = [
  'Choose something a little harder and test it the same way.',
  'Do the same thing once more this week. Repeating it is what makes it stick.',
  'Do it again, and leave out one more thing you do to feel safe.',
  'Make the next one smaller. If fear keeps stopping you, a therapist can do this with you.',
];

export const ANXIETY_EXERCISES: RealExercise[] = [
  {
    id: 'fear-prediction-test',
    toolType: 'lib_fear_prediction_test',
    why: 'Avoiding something keeps the fear strong, because you never find out what would have happened. Here you guess first, then go and look.',
    scene: 'Maya always finds a reason to miss the team lunch. She is sure she would freeze in front of everyone, so she decides to go once and see.',
    careful: 'For everyday fears. If someone or somewhere is unsafe, trust that and stay away.',
    basis: 'Behavioural experiments, from cognitive behavioural therapy (CBT)',
    ask: [
      [write('plan', 'What are you going to do?', { hint: 'Something you would usually avoid, small enough to try.', eg: 'Go to the team lunch.' }), when('when', 'When?')],
      [
        write('feared', 'What do you think will happen?', { hint: 'Write something another person could see.', tip: '“It will be awful” is hard to check. “I will have to leave” is easier.', eg: 'I will freeze and everyone will stare at me.' }),
        one('sure', 'How sure are you?', SURE, { eg: 'Very sure' }),
      ],
      [
        write('look', 'How will you know if you were right?', { hint: 'One or two things to look out for.', eg: 'Do I freeze? Does everyone stare?' }),
        one('drop', 'What do you usually do to feel safer?', ['Look at my phone', 'Stay near the door', 'Stay quiet', 'Rehearse what to say', 'Only go with someone', 'None of these'], { hint: 'Leaving it out makes the test fair.', none: 5, own: true, optional: true, eg: 'Look at my phone' }),
      ],
    ],
    go: {
      title: 'Now go and find out.',
      rows: [
        { label: 'What you will do', from: 'plan' },
        { label: 'What to look for', from: 'look' },
        { label: 'Leave this out', from: 'drop' },
        { label: 'Stay until', text: 'You know the answer, even if you feel anxious.' },
      ],
      askAfter: 90,
    },
    after: [
      [write('happened', 'What really happened?', { hint: 'What you saw and heard, not what you guess people thought.', eg: 'I went quiet for a bit. Two people asked about my weekend.' })],
      [
        one('sure_now', 'If you did it again, how sure would you be that your fear would come true?', SURE_NOW, { eg: 'Half and half' }),
        write('learned', 'What would you like to remember next time?', { optional: true, eg: 'Going quiet did not ruin it.' }),
      ],
    ],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'You feared', from: 'feared' },
        { label: 'What happened', from: 'happened' },
        { label: 'How sure you were, then and now', from: 'sure', now: 'sure_now' },
        { label: 'To remember', from: 'learned' },
      ],
      next: { by: 'sure_now', texts: TEST_NEXT },
    },
  },
  {
    id: 'test-a-worry',
    toolType: 'test_a_worry',
    why: 'A worry can feel like a fact. A small test shows you whether it is one, which arguing with yourself rarely does.',
    scene: 'Jonas is stuck on a report but does not dare to ask for help. He believes his manager would lose faith in him.',
    careful: 'Not for worries about your safety, or about new symptoms in your body. Those need a person who can help.',
    basis: 'Behavioural experiments, from cognitive behavioural therapy (CBT)',
    ask: [
      [
        write('worry', 'What are you worried will happen?', { hint: 'Write it as a guess you could check.', eg: 'If I ask for help, my manager will think I cannot do my job.' }),
        one('sure', 'How sure are you?', SURE, { eg: 'Very sure' }),
      ],
      [
        write('test', 'What is a small, safe way to test it?', { tip: 'Choose something you could do in a few minutes, and could undo.', eg: 'Ask my manager one question about the report.' }),
        write('signs', 'What would show the worry was right? What would show it was not?', { eg: 'Right: my manager sighs or takes the work away. Not right: my manager just answers.' }),
      ],
      [when('when', 'When will you try it?')],
    ],
    go: {
      title: 'Try it and see.',
      rows: [
        { label: 'Your test', from: 'test' },
        { label: 'What to look for', from: 'signs' },
        { label: 'While you wait', text: 'When the worry comes back, tell yourself: “I am going to find out.”' },
      ],
      askAfter: 60,
    },
    after: [
      [write('happened', 'What really happened?', { hint: 'What you saw and heard, not what you guess people thought.', eg: 'My manager answered and thanked me for checking.' })],
      [
        one('sure_now', 'How sure are you of the worry now?', SURE_NOW, { eg: 'A little' }),
        write('learned', 'What does this tell you?', { optional: true, eg: 'Asking looked careful, not weak.' }),
      ],
    ],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'The worry', from: 'worry' },
        { label: 'What happened', from: 'happened' },
        { label: 'How sure you were, then and now', from: 'sure', now: 'sure_now' },
        { label: 'What it tells you', from: 'learned' },
      ],
      next: {
        by: 'sure_now',
        texts: [
          'Pick the next worry that keeps coming back, and test that one.',
          'Test it once more in a different situation, so you can trust the answer.',
          'One test is not always enough. Try the same thing with someone else, or on another day.',
          'If the worry was right, you now have a real problem you can work on. “Solve one problem” can help. If it was not, talk it through with someone.',
        ],
      },
    },
  },
  {
    id: 'fear-first-ladder',
    toolType: 'lib_fear_first_ladder',
    why: 'Fear shrinks when you meet it in small steps, often enough to learn that you can cope. You choose every step.',
    scene: 'Priya has avoided lifts for years. Her closest friend has just moved to a sixth-floor flat, and she wants to be able to visit.',
    careful: 'Do this with a therapist if the fear comes from something traumatic. If you faint around blood or needles, ask a doctor or therapist first, because it needs a different method.',
    basis: 'Graded exposure, from cognitive behavioural therapy (CBT)',
    ask: [
      [write('goal', 'What would you love to be able to do?', { eg: 'Take the lift to my friend’s flat on the sixth floor.' })],
      [
        write('easy', 'What is a version that is only a little scary?', { tip: 'Change the distance, the time, the place or who is with you.', eg: 'Stand by a lift and watch the doors open and close.' }),
        write('middle', 'What are two or three steps in between?', { eg: 'Step in and out. Go up one floor with a friend. Go up one floor alone.' }),
      ],
      [
        write('first', 'Which step will you do first?', { hint: 'It should feel hard, but possible.', eg: 'Watch the lift for ten minutes.' }),
        when('when', 'When will you do it?'),
      ],
    ],
    go: {
      title: 'Your first step',
      rows: [
        { label: 'What you will do', from: 'first' },
        { label: 'Stay until', text: 'You have learned something new about being there. You do not have to feel calm first.' },
        { label: 'Then', text: 'Do the same step several times before you move up.' },
      ],
      askAfter: 60,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'About as hard as I expected' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'My heart was fast at first. After a few minutes I was bored.' }),
    ]],
    found: {
      title: 'Where you are now',
      rows: [
        { label: 'Where you are going', from: 'goal' },
        { label: 'The step', from: 'first' },
        { label: 'How it went', from: 'how' },
        { label: 'What you noticed', from: 'noticed' },
        { label: 'Steps still to come', from: 'middle' },
      ],
      next: {
        by: 'how',
        texts: [
          'Do this step again until it feels ordinary, then take the next one.',
          'Do the same step again this week. The second time teaches you more than the first.',
          'Add a smaller step in between. Going slower is still going forward.',
          'That happens. Choose a smaller step, or a day with more room in it.',
        ],
      },
    },
  },
  {
    id: 'fear-small-crutches',
    toolType: 'lib_fear_small_crutches',
    why: 'The things you do to feel safe help for a moment, but then they get the credit. Leaving one out lets you see that it was you who managed.',
    scene: 'Sofia can go to the cinema, but only with a friend and only in the seat nearest the exit. She wants to find out if she really needs the seat.',
    careful: 'Keep taking any medicine, and keep anything a doctor told you to use or carry.',
    basis: 'Work on safety behaviours, from cognitive behavioural therapy (CBT)',
    ask: [
      [many('habits', 'What do you do so that you feel safe?', ['Sit near the exit', 'Keep my phone in my hand', 'Only go with someone', 'Check again and again', 'Avoid eye contact', 'Always carry water'], { eg: 'Only go with someone, sit near the exit' })],
      [
        write('drop', 'Which one would be easiest to leave out?', { eg: 'Sitting near the exit.' }),
        write('believe', 'What do you think would happen without it?', { eg: 'I would panic and not be able to get out.' }),
      ],
      [
        write('where', 'Where will you try it?', { hint: 'Somewhere truly safe.', eg: 'The cinema, a quiet afternoon film.' }),
        when('when', 'When?'),
      ],
    ],
    go: {
      title: 'Leave out just this one.',
      rows: [
        { label: 'Leave out', from: 'drop' },
        { label: 'Where', from: 'where' },
        { label: 'If you feel the pull', text: 'Notice it and wait a little. You can always choose to use it, and try again another day.' },
      ],
      askAfter: 120,
    },
    after: [[
      write('happened', 'What happened without it?', { eg: 'I wanted to move for the first ten minutes. Then I forgot about it.' }),
      one('how', 'How was it?', HOW_IT_WENT, { eg: 'Easier than I expected' }),
    ]],
    found: {
      title: 'What you found out',
      rows: [
        { label: 'You thought', from: 'believe' },
        { label: 'What happened', from: 'happened' },
        { label: 'How it was', from: 'how' },
      ],
      next: {
        by: 'how',
        texts: [
          'Leave it out again this week, then choose the next one.',
          'Leave the same one out twice more. It gets easier with practice.',
          'Try leaving it out for just part of the time, such as the first ten minutes.',
          'Choose an easier place, or one you will be in anyway this week.',
        ],
      },
    },
  },
  {
    id: 'panic-card',
    toolType: 'lib_panic_card',
    why: 'In a panic attack, ordinary body changes feel dangerous. Words you wrote while you were calm are easier to trust.',
    scene: 'Daniel has had several panic attacks. Each time he thinks it is his heart, although his doctor has checked it. He writes this card on a calm day.',
    careful: 'Call emergency services for chest pain that is new, spreads or does not ease, or if you pass out.',
    basis: 'Cognitive therapy for panic (David Clark)',
    ask: [
      [many('body', 'What does panic do in your body?', ['Fast heart', 'Tight chest', 'Dizzy', 'Shaking', 'Hard to breathe', 'Feeling unreal'], { eg: 'Fast heart, dizzy' })],
      [
        write('scary', 'What does it make you fear?', { eg: 'That I am having a heart attack.' }),
        write('before', 'What has happened every other time?', { tip: 'Stick to what really happened.', eg: 'It peaked, then it eased. My doctor checked my heart and it was fine.' }),
      ],
      [write('card', 'Now write your card', { hint: 'One or two sentences, short enough to read with shaking hands.', eg: 'This is panic. I have had it before. I can stay here and let it pass.' })],
    ],
    found: {
      title: 'Your card',
      rows: [
        { label: 'Read this first', from: 'card' },
        { label: 'What you may feel', from: 'body' },
        { label: 'Every other time', from: 'before' },
      ],
      next: { texts: ['Take a photo of this, and read it once a day while you are calm. Then you will know it when you need it.'] },
    },
  },
  {
    id: 'panic-record',
    toolType: 'panic_record',
    why: 'After a panic attack, fear remembers the worst part. Writing down what really happened gives you a fairer memory for next time.',
    scene: 'Amina had a panic attack in a supermarket queue and hurried out. That evening she writes down what really happened.',
    careful: 'See a doctor if this was your first attack, or if it felt different from the others.',
    basis: 'Cognitive therapy for panic (David Clark)',
    ask: [
      [write('where', 'Where were you, and what was happening?', { eg: 'In the supermarket queue, tired after work.' })],
      [
        many('body', 'What did you feel in your body?', ['Racing heart', 'Breathless', 'Dizzy', 'Tight chest', 'Tingling', 'Shaking', 'Hot or sweaty', 'Unreal or far away'], { eg: 'Racing heart, dizzy' }),
        many('feared', 'What were you afraid would happen?', ['A heart attack', 'Fainting', 'Losing control', 'Being sick', 'Embarrassing myself'], { eg: 'Fainting' }),
      ],
      [
        write('happened', 'What really happened?', { eg: 'It was strongest for a few minutes and then it eased. I did not faint.' }),
        one('stayed', 'Did you stay?', ['I stayed', 'I left, then went back', 'I left'], { eg: 'I left, then went back' }),
      ],
    ],
    found: {
      title: 'A fairer memory',
      rows: [
        { label: 'You were afraid of', from: 'feared' },
        { label: 'What really happened', from: 'happened' },
        { label: 'Where', from: 'where' },
      ],
      next: {
        by: 'stayed',
        texts: [
          'Staying showed you that panic passes. Go to the same kind of place again this week.',
          'Going back was the important part. Next time, see if you can wait nearby instead of leaving.',
          'Wanting to leave makes sense. Next time, try waiting a few minutes before you decide.',
        ],
      },
    },
  },
  {
    id: 'health-worry-check',
    toolType: 'health_worry_check',
    why: 'Checking and searching calm you for a moment, and then the doubt comes back. Waiting lets the worry settle without them.',
    scene: 'Peter has a headache after a long day at work. His doctor has looked at these headaches before, but he wants to search online again.',
    careful: 'For symptoms a doctor has already looked at, or ordinary aches. Anything new, severe or getting worse needs a doctor, not an exercise.',
    basis: 'CBT for health anxiety',
    ask: [
      [
        write('noticed', 'What did you notice in your body?', { eg: 'A headache behind my eyes.' }),
        write('worry', 'What are you afraid it means?', { eg: 'That it is something serious nobody has found.' }),
      ],
      [
        many('urge', 'What do you want to do about it?', ['Check my body', 'Search online', 'Ask someone to reassure me', 'Avoid thinking about it'], { eg: 'Search online' }),
        many('other', 'What else could explain it?', ['Stress or anxiety', 'Tiredness', 'How I was sitting', 'Something I ate', 'An ordinary body change', 'Something already checked'], { eg: 'Tiredness, a long day at a screen' }),
      ],
      [
        { id: 'wait', kind: 'wait', ask: 'How long can you wait before you do it?', options: ['15 minutes', '30 minutes', 'An hour'], minutes: [15, 30, 60], eg: '30 minutes' },
        write('instead', 'What will you do while you wait?', { eg: 'Cook dinner with the radio on.' }),
      ],
    ],
    go: {
      title: 'Wait first, then decide.',
      rows: [
        { label: 'While you wait', from: 'instead' },
        { label: 'It could also be', from: 'other' },
        { label: 'When the time is up', text: 'You are allowed to check. See if you still want to.' },
      ],
    },
    after: [[
      one('urge_now', 'How strong is the urge now?', ['Much weaker', 'A little weaker', 'The same', 'Stronger'], { eg: 'A little weaker' }),
      write('learned', 'What did you notice while you waited?', { optional: true, eg: 'I forgot about it for a while.' }),
    ]],
    found: {
      title: 'What waiting showed you',
      rows: [
        { label: 'The worry', from: 'worry' },
        { label: 'The urge now', from: 'urge_now' },
        { label: 'What you noticed', from: 'learned' },
      ],
      next: {
        by: 'urge_now',
        texts: [
          'Next time, wait a little longer. The urge can fade without you doing anything.',
          'It is moving in the right direction. Wait the same time again next time.',
          'That is common at first. Try once more with something that needs your hands and your attention.',
          'If you are worried because something has changed in your body, speak to a doctor. If it is the same worry as before, tell someone how hard this is.',
        ],
      },
    },
  },
  {
    id: 'after-social-event',
    toolType: 'after_social_event',
    why: 'When you replay an evening looking for mistakes, you find them. A fair look includes everything you saw and heard.',
    scene: 'Lena went to a friend’s birthday last night. Since then she keeps replaying the moment when she got a name wrong.',
    basis: 'Cognitive therapy for social anxiety (Clark and Wells)',
    ask: [
      [write('event', 'What was the event?', { eg: 'A friend’s birthday.' })],
      [
        write('feared', 'What did you fear would happen?', { eg: 'I would say something stupid and everyone would notice.' }),
        write('happened', 'What really happened?', { hint: 'What you saw and heard, not what you guess people thought.', eg: 'I mixed up a name. The person laughed and we kept talking.' }),
      ],
      [
        write('well', 'What went well, even a small part?', { eg: 'I asked someone about their new job.' }),
        many('used', 'What did you do to feel safer?', ['Rehearsed what to say', 'Avoided eye contact', 'Stayed quiet', 'Held a drink or my phone', 'Left early', 'Drank to cope'], { optional: true, eg: 'Rehearsed what to say' }),
      ],
      [write('next', 'What will you do differently next time?', { hint: 'One small thing.', eg: 'Say what I think without practising it first.' })],
    ],
    found: {
      title: 'A fair look back',
      rows: [
        { label: 'You feared', from: 'feared' },
        { label: 'What happened', from: 'happened' },
        { label: 'What went well', from: 'well' },
        { label: 'Next time', from: 'next' },
      ],
      next: { texts: ['When the replay starts, say “I have already looked at this” and go back to what you were doing.'] },
    },
  },
  {
    id: 'performance-prep',
    toolType: 'performance_prep',
    why: 'You do not have to feel calm to do well. Practising out loud and knowing where to put your attention help you do it while nervous.',
    scene: 'Marcus has to speak to the board on Thursday. He is afraid that his mind will go blank in front of them.',
    basis: 'CBT for performance anxiety',
    ask: [
      [write('event', 'What is coming up?', { eg: 'Thursday’s presentation to the board.' }), when('when', 'When is it?')],
      [
        many('worry', 'What worries you most?', ['My mind going blank', 'Shaking or blushing', 'My voice wobbling', 'Being judged', 'Making a mistake', 'Questions I cannot answer'], { eg: 'My mind going blank' }),
        many('practise', 'How will you practise?', ['Out loud at home', 'In front of a friend', 'On video', 'Standing up, as on the day'], { eg: 'Out loud at home, standing up' }),
      ],
      [
        write('opening', 'What is the first thing you will say or do?', { tip: 'Learn this part by heart. The start is usually the hardest.', eg: 'Good morning. I will show you three things today.' }),
        write('focus', 'What do you most want people to understand?', { hint: 'Put your attention here instead of on yourself.', eg: 'That the plan saves money.' }),
      ],
    ],
    go: {
      title: 'Your plan for the day',
      rows: [
        { label: 'Before then', from: 'practise' },
        { label: 'Start with', from: 'opening' },
        { label: 'Keep your attention on', from: 'focus' },
        { label: 'If your mind goes blank', text: 'Pause, take a sip of water and say your last point again.' },
      ],
      askAfter: 180,
    },
    after: [[
      one('how', 'How did it go?', HOW_IT_WENT, { eg: 'About as hard as I expected' }),
      write('well', 'What went well, even a small part?', { eg: 'I lost my place and found it again.' }),
      write('differently', 'What would you do differently?', { optional: true, eg: 'Practise the ending too.' }),
    ]],
    found: {
      title: 'A fair look back',
      rows: [
        { label: 'How it went', from: 'how' },
        { label: 'What went well', from: 'well' },
        { label: 'Next time', from: 'differently' },
      ],
      next: {
        by: 'how',
        texts: [
          'Say yes to the next one while this is fresh.',
          'Do another one soon, even a small one. Long gaps let the fear grow back.',
          'Ask someone who was there for one thing that worked. Fear leaves those out.',
          'If it was put off, keep this plan. If you avoided it, choose a smaller version to do this week.',
        ],
      },
    },
  },
  {
    id: 'park-the-worry',
    toolType: 'park_the_worry',
    why: 'Telling yourself not to worry rarely works. Giving the worry a time and a place does, because you are not ignoring it.',
    scene: 'Ines heard that rents in her street are going up. She has thought about it all morning and cannot get on with her work.',
    careful: 'If someone may be in danger, do not park it. Get help now.',
    basis: 'Worry postponement, from CBT for worry',
    ask: [
      [write('worry', 'What is the worry, in one sentence?', { eg: 'My landlord will put the rent up and we will have to move.' })],
      [
        one('can_act', 'Is there anything you can do about it today?', ['Yes, one small thing', 'Not today', 'I am not sure'], { eg: 'Yes, one small thing' }),
        write('small_thing', 'If there is, what is it?', { optional: true, eg: 'Find the tenancy agreement.' }),
      ],
      [when('when', 'When will you come back to it?', { hint: 'Choose a quarter of an hour, not too close to bedtime.' })],
    ],
    go: {
      title: 'It is parked.',
      rows: [
        { label: 'The worry', from: 'worry' },
        { label: 'Do this today', from: 'small_thing' },
        { label: 'If it comes back early', text: 'Tell yourself: “It has a time.” Then go back to what your hands were doing.' },
      ],
      askAfter: 0,
    },
    after: [[
      one('still', 'Does it still need you?', ['No, it has faded', 'Yes, and I can do something', 'Yes, but I cannot change it'], { eg: 'Yes, and I can do something' }),
      write('next_step', 'What is the next small step?', { optional: true, eg: 'Ask the landlord what is planned.' }),
    ]],
    found: {
      title: 'Your worry, later on',
      rows: [
        { label: 'The worry', from: 'worry' },
        { label: 'Does it still need you?', from: 'still' },
        { label: 'The next small step', from: 'next_step' },
      ],
      next: {
        by: 'still',
        texts: [
          'Many worries fade like this. Remember it the next time one says it cannot wait.',
          'Do that one step, and then stop for today.',
          'Give it another time tomorrow, and do something now that has your full attention. If it never eases, talk it over with someone.',
        ],
      },
    },
  },
];
