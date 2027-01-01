import { q, type LibraryExercise } from './types';

/** Further exercises for groups that began with only a few, added to the end of each group. */
export const MORE_BY_GROUP: Record<string, LibraryExercise[]> = {
  decisions: [
    {
      id: 'decision-two-week-try',
      title: 'Try it before you decide',
      summary: 'Turn a big choice into a small test.',
      time: '6 min',
      howTo: [
        'Some choices can be tried first, such as a class before a degree.',
        'Decide what you want to learn from the test.',
        'Set an end date, so that it does not drift.',
      ],
      fields: [
        q('choice', 'What are you trying to decide?'),
        q('test', 'What small version could you try?', 'For example: a day with someone who does the job, or a week in the new area.'),
        q('learn', 'What do you want to find out?'),
        q('end', 'When will you look at what you learned?'),
      ],
    },
    {
      id: 'decision-regret',
      title: 'When you regret a decision',
      summary: 'Be fair to the person you were, and choose what comes next.',
      time: '7 min',
      howTo: [
        'Looking back, the answer can seem obvious. It was not obvious then.',
        'Separate what you can still change from what you cannot.',
        'Take one lesson with you, not a life sentence.',
      ],
      fields: [
        q('what', 'What do you wish you had done?'),
        q('then', 'What did you know, need or fear at the time?'),
        q('change', 'What could still be changed or repaired?'),
        q('lesson', 'What do you want to remember for next time?'),
      ],
    },
  ],
  'caring-for-someone': [
    {
      id: 'caring-short-break',
      title: 'Plan a real break',
      summary: 'Arrange a short break, and make sure it feels safe to take it.',
      time: '6 min',
      howTo: [
        'A break you keep worrying through does not rest you.',
        'Write down what the other person needs to know.',
        'Begin with an hour if a day is not possible.',
      ],
      fields: [
        q('long', 'How long could you take?', undefined, ['One hour', 'An afternoon', 'One night', 'A few days']),
        q('who', 'Who, or which service, could step in?'),
        q('notes', 'What do they need to know?', 'Medicines, routines, what upsets them, who to call.'),
        q('do', 'What will you do with the time?', 'Doing nothing counts.'),
      ],
    },
    {
      id: 'caring-slow-goodbye',
      title: 'Losing someone a little at a time',
      summary: 'Make space for grief while the person is still here.',
      time: '7 min',
      howTo: [
        'With dementia or serious illness, grief can begin long before a death.',
        'You can miss who they were and love who they are now.',
        'Look for the moments of connection that are still possible.',
      ],
      fields: [
        q('miss', 'What do you already miss?'),
        q('still', 'What is still there?', 'A smile, a song, holding hands.'),
        q('say', 'Is there anything you would like to say while you can?'),
        q('support', 'Who can hear how hard this is?'),
      ],
    },
  ],
  'pregnancy-parenthood': [
    {
      id: 'newborn-night-plan',
      title: 'A plan for the nights',
      summary: 'Share the nights fairly and protect some sleep.',
      time: '6 min',
      howTo: [
        'Make this plan in the daytime, not at four in the morning.',
        'Aim for one longer stretch of sleep for each adult, if there are two of you.',
        'Never plan to sleep with your baby on a sofa or armchair.',
        'If you cannot sleep even when the baby sleeps, tell a health professional.',
      ],
      fields: [
        q('now', 'What happens at night now?'),
        q('share', 'Who could take which part?'),
        q('day', 'When could you rest in the day, and who could help?'),
        q('drop', 'What can you stop doing for now?', undefined, ['Housework', 'Visitors', 'Cooking from scratch', 'Replying to messages']),
      ],
    },
    {
      id: 'parent-ask-help',
      title: 'Tell a professional how you are',
      summary: 'Prepare a few honest sentences for your midwife, health visitor or doctor.',
      time: '5 min',
      howTo: [
        'Many parents say "fine" because the appointment is short.',
        'Write it down and hand it over if speaking is hard.',
        'Thoughts of harming yourself or your baby, confusion, or seeing or hearing things others do not are an emergency. Get help now.',
      ],
      fields: [
        q('feel', 'How have you really been?', undefined, ['Low', 'Anxious', 'Angry', 'Numb', 'Not bonding', 'Scared of my thoughts']),
        q('long', 'How long has it been like this?'),
        q('worst', 'What is the hardest part of the day?'),
        q('first', 'What will your first sentence be?', 'For example: "I\'m not coping as well as I look."'),
      ],
    },
  ],
  'later-life': [
    {
      id: 'later-life-stories',
      title: 'Tell a story from your life',
      summary: 'Write down one memory that you would like to keep or pass on.',
      time: '10 min',
      basis: 'Life review and reminiscence work',
      howTo: [
        'Pick one moment, not your whole life.',
        'Add details, such as a smell, a voice or what you were wearing.',
        'If a painful memory comes up, you can stop or choose another.',
      ],
      fields: [
        q('moment', 'Which moment comes to mind?', 'A first job, a journey, a person who changed something for you.'),
        q('detail', 'What do you see, hear or smell?'),
        q('strength', 'What does it show about you?'),
        q('share', 'Who would you like to share it with?'),
      ],
    },
    {
      id: 'later-life-stay-steady',
      title: 'Keep doing what matters',
      summary: 'Find another way to do something that has become harder.',
      time: '6 min',
      basis: 'Selection, optimisation and compensation (Baltes and Baltes)',
      howTo: [
        'Choose what matters most, rather than trying to keep everything.',
        'Think about when you have the most energy.',
        'Use help or tools without shame. They are there to give you more life.',
      ],
      fields: [
        q('love', 'What do you love that has become harder?'),
        q('heart', 'Which part of it matters most?'),
        q('adapt', 'How could you do that part differently?', undefined, ['Shorter', 'With someone', 'At a better time', 'Sitting down', 'With an aid', 'Teaching it']),
        q('ask', 'Who could you ask for help or advice?'),
      ],
    },
  ],
  neurodivergence: [
    {
      id: 'neuro-after-shutdown',
      title: 'After a meltdown or shutdown',
      summary: 'Recover first, then learn what filled you up.',
      time: '6 min',
      howTo: [
        'A meltdown or shutdown is your system being overloaded. It is not bad behaviour.',
        'Rest before you try to work it out.',
        'Look at the whole day, not only the last thing that happened.',
      ],
      fields: [
        q('now', 'What do you need to recover?', undefined, ['Quiet', 'Dark', 'Pressure or a blanket', 'Food or water', 'Being alone', 'No questions']),
        q('built', 'What had built up during the day?'),
        q('sign', 'Was there an early sign?'),
        q('tell', 'What would you like people to do next time?'),
      ],
    },
    {
      id: 'neuro-explain',
      title: 'Explain how your mind works',
      summary: 'Find a short way to tell someone what helps you.',
      time: '6 min',
      howTo: [
        'You decide who to tell and how much.',
        'Say what happens, then what helps.',
        'Practical requests are easier to act on than labels.',
      ],
      fields: [
        q('who', 'Who would you like to tell?'),
        q('happens', 'What do you want them to understand?', 'For example: "If I look away, I\'m still listening."'),
        q('helps', 'What would help?', undefined, ['Written instructions', 'Fewer interruptions', 'Warning about changes', 'Quiet space', 'Clear deadlines']),
        q('say', 'Write it in two sentences'),
      ],
    },
  ],
  'perfectionism-procrastination': [
    {
      id: 'perfect-done-list',
      title: 'Define done before you start',
      summary: 'Decide when to stop, while you still can.',
      time: '4 min',
      howTo: [
        'Without a finish line, there is always one more thing to fix.',
        'Write what the task needs, not what would impress.',
        'When you reach it, stop, even if it itches.',
      ],
      fields: [
        q('task', 'What is the task?'),
        q('needs', 'What does it really need to do?'),
        q('done', 'How will you know it is done?', 'For example: one page, spelling checked once, sent by four.'),
        q('stop', 'What will you do straight after stopping?'),
      ],
    },
    {
      id: 'procrastination-restart',
      title: 'Start again after a lost day',
      summary: 'Drop the guilt, and save what is left.',
      time: '4 min',
      howTo: [
        'A lost day often turns into a lost week because of guilt.',
        'You do not have to catch up on everything.',
        'Pick the one thing that would help most in the time you have.',
      ],
      fields: [
        q('got', 'What got in the way?', 'Tiredness, fear, not knowing how to begin, a real need for rest.'),
        q('time', 'How much time is really left today?'),
        q('one', 'What single thing would help most?'),
        q('step', 'What is the first two-minute step?'),
      ],
    },
  ],
  'discrimination-bullying': [
    {
      id: 'unfair-put-it-down',
      title: 'Put it down for tonight',
      summary: 'Let your body and mind rest after being treated unfairly.',
      time: '5 min',
      howTo: [
        'Being on guard all day is tiring.',
        'What happened matters, and you are also allowed to rest from it.',
        'Choose where you will be, who you will be with, and what you will not look at.',
      ],
      fields: [
        q('carry', 'What are you still carrying from today?'),
        q('truth', 'What do you know to be true about you?'),
        q('place', 'Where, or with whom, do you not have to explain yourself?'),
        q('pause', 'What will you leave until tomorrow?', undefined, ['News', 'Social media', 'Replying', 'Deciding what to do', 'Explaining it to others']),
      ],
    },
    {
      id: 'online-abuse-plan',
      title: 'When it happens online',
      summary: 'Protect yourself from abuse, threats or pile-ons.',
      time: '6 min',
      howTo: [
        'Save evidence before you block: screenshots, names, dates and links.',
        'You do not owe anyone a reply.',
        'Threats, stalking and shared private images can be crimes. Report them to the platform and the police.',
      ],
      fields: [
        q('what', 'What is happening, and where?'),
        q('saved', 'What evidence have you saved?'),
        q('protect', 'What will you do now?', undefined, ['Block', 'Report', 'Make my account private', 'Take a break', 'Ask a friend to check for me']),
        q('tell', 'Who will you tell?'),
      ],
    },
  ],
  'unsafe-relationships': [
    {
      id: 'unsafe-one-person',
      title: 'Tell one safe person',
      summary: 'Plan who, how and when, without putting yourself at risk.',
      time: '5 min',
      howTo: [
        'Only do this if nobody unsafe can see your screen or your saved work.',
        'Choose someone who will not confront the person or tell them.',
        'If you are in danger now, call emergency services.',
      ],
      fields: [
        q('who', 'Who might be safe to tell?', 'You can use initials.'),
        q('how', 'What is the safest way to reach them?', undefined, ['In person', 'From work', 'From a friend\'s phone', 'Through a doctor', 'Through a helpline']),
        q('say', 'What could you say?', 'For example: "Things at home aren\'t okay. Please don\'t say anything to them."'),
        q('need', 'What would you like them to do, or not do?'),
      ],
    },
  ],
  'dating-intimacy': [
    {
      id: 'dating-after-hurt',
      title: 'Trusting again after being hurt',
      summary: 'Let someone in slowly, at your own pace.',
      time: '7 min',
      howTo: [
        'Caution makes sense after you have been hurt.',
        'Look at what this person does over time.',
        'Share a little, see how they treat it, then decide on the next step.',
      ],
      fields: [
        q('fear', 'What are you afraid will happen again?'),
        q('different', 'What is different now, in you or in them?'),
        q('see', 'What do you want to see before you share more?', undefined, ['They keep their word', 'They respect a no', 'They listen', 'They are the same in private']),
        q('small', 'What small thing could you share next?'),
      ],
    },
  ],
  'habits-urges': [
    {
      id: 'urge-ten-minutes',
      title: 'Get through the next ten minutes',
      summary: 'A short plan for right now, when the urge is strong.',
      time: '3 min',
      howTo: [
        'Urges rise and fall. You only need to get through this one.',
        'Move away from the thing, or move it away from you.',
        'If you drink heavily every day, or use sedatives daily, do not stop suddenly. Get medical advice first.',
      ],
      fields: [
        q('strong', 'How strong is it?', undefined, ['Small', 'Medium', 'Strong', 'Almost unbearable']),
        q('move', 'Where will you go, or what will you put out of reach?'),
        q('do', 'What will you do for ten minutes?', undefined, ['Call someone', 'Shower', 'Walk', 'Eat something', 'Clean one thing', 'Play music']),
        q('after', 'What is the urge like now?'),
      ],
    },
    {
      id: 'evening-of-your-own',
      title: 'An evening that is yours',
      summary: 'For staying up late because it is your only free time.',
      time: '5 min',
      howTo: [
        'You probably need that time, so do not give it up.',
        'Move a piece of it to an hour that costs you less.',
        'Decide how the evening will end before it begins.',
      ],
      fields: [
        q('gives', 'What does the late hour give you?'),
        q('time', 'When could you have it earlier?'),
        q('end', 'How will your evening end?'),
      ],
    },
  ],
  'work-study': [
    {
      id: 'shift-sleep-plan',
      title: 'A sleep plan for shift work',
      summary: 'Protect your sleep after a night shift, and get home safely.',
      time: '6 min',
      howTo: [
        'Make this plan before the shift, while you are awake enough to think.',
        'Light, noise and other people are what usually end daytime sleep.',
        'If your eyes are closing, do not drive home.',
      ],
      fields: [
        q('before', 'When will you sleep before the shift?'),
        q('home', 'How will you get home when you are tired?'),
        q('bed', 'When will you be in bed?'),
        q('wakes', 'What usually wakes you, and what will you do about it?'),
      ],
    },
  ],
};
