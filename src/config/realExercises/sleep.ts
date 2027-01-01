import { HOW_IT_WENT, many, one, when, write, type RealExercise } from './types';

export const SLEEP_EXERCISES: RealExercise[] = [
  {
    id: 'sleep-wind-down',
    toolType: 'sleep_wind_down',
    why: 'Sleep cannot be forced, but you can make it easier. A slower last hour lets sleepiness catch up with you.',
    scene: 'Oskar works on his laptop until he goes to bed, and then lies there thinking about his emails. Tonight he tries a slower last hour.',
    careful: 'If you gasp or stop breathing in your sleep, or struggle to stay awake in the day, see a doctor.',
    basis: 'CBT for insomnia, which sleep doctors recommend first',
    ask: [
      [
        when('when', 'When will you start slowing down?', { hint: 'About an hour before you usually feel sleepy.' }),
        many('last_hour', 'What will you do in that hour?', ['Dim the lights', 'Put screens away', 'A warm shower', 'Read something easy', 'Quiet music', 'Set out tomorrow’s things'], { eg: 'Dim the lights, read something easy' }),
      ],
      [write('off_my_mind', 'What might keep your mind busy tonight?', { hint: 'Write it here so you do not have to hold it in bed.', optional: true, eg: 'The email to my manager. I will write it at ten tomorrow.' })],
      [one('if_awake', 'If you cannot sleep, what will you get up and do?', ['Read in dim light', 'Listen to something calm', 'Fold washing', 'Sit somewhere quiet'], { own: true, hint: 'Something dull and quiet, away from the bed.', eg: 'Read in dim light' })],
    ],
    go: {
      title: 'Your evening',
      rows: [
        { label: 'In the last hour', from: 'last_hour' },
        { label: 'Go to bed', text: 'When your eyes are heavy, not because of the clock.' },
        { label: 'If you lie awake for what feels like 20 minutes', from: 'if_awake' },
        { label: 'Leave this until tomorrow', from: 'off_my_mind' },
      ],
      askAfter: 720,
    },
    after: [[
      one('how', 'How was your evening?', HOW_IT_WENT, { eg: 'Easier than I expected' }),
      write('noticed', 'What helped, even a little?', { optional: true, eg: 'Leaving my phone in the kitchen.' }),
    ]],
    found: {
      title: 'Your evening',
      rows: [
        { label: 'How it was', from: 'how' },
        { label: 'What helped', from: 'noticed' },
        { label: 'What you did', from: 'last_hour' },
      ],
      next: {
        by: 'how',
        texts: [
          'Do the same tonight. Your body learns the order of things.',
          'Keep it for a week before you judge it. One night says very little.',
          'Keep only one part of it tonight, the one that felt easiest.',
          'Choose one thing that takes a minute, such as dimming the lights.',
        ],
      },
    },
  },
  {
    id: 'evening-of-your-own',
    toolType: 'lib_evening_of_your_own',
    why: 'If you stay up late, you probably need that time. So do not give it up. Move a piece of it to an hour that costs you less.',
    scene: 'Mei watches videos until one, because it is the only time when nobody needs her. She is tired every morning.',
    careful: 'If you stay up because you are afraid to sleep or do not feel safe at home, this is not the right exercise. Talk to someone you trust, or open Get help.',
    basis: 'Research on bedtime procrastination',
    ask: [
      [one('gives', 'What does the late hour give you?', ['Quiet', 'Being alone', 'Fun', 'Nobody needing me', 'Not thinking about tomorrow'], { own: true, eg: 'Nobody needing me' })],
      [
        write('what', 'What could give you that, and truly feel good?', { tip: 'Something you would miss if it was gone.', eg: 'Reading in the car with a coffee.' }),
        when('when', 'When will you have it, before it gets late?'),
      ],
      [write('tell', 'Who needs to know that it is yours?', { optional: true, eg: 'Jun. He does the bath on Tuesday.' })],
      [one('end', 'How will your evening end?', ['One episode, then the light goes off', 'Phone charges outside the bedroom', 'Ready for bed before I sit down', 'An alarm that says “enough”'], { own: true, eg: 'Ready for bed before I sit down' })],
    ],
    go: {
      title: 'Your time',
      rows: [
        { label: 'What you will do', from: 'what' },
        { label: 'Who you will tell', from: 'tell' },
        { label: 'How the evening ends', from: 'end' },
      ],
      askAfter: 720,
    },
    after: [[
      one('was', 'Did you get your time?', ['Yes, and I went to bed earlier', 'Yes, but I still stayed up', 'Something got in the way', 'No'], { eg: 'Yes, but I still stayed up' }),
      write('noticed', 'What did you notice?', { optional: true, eg: 'I did not want the second episode as much.' }),
    ]],
    found: {
      title: 'Your time',
      rows: [
        { label: 'What you chose', from: 'what' },
        { label: 'How it went', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep this evening every week. Add a second one when you can.',
          'That is a good start. Keep the time, and change only the ending.',
          'Ask who or what it was. Your time may need a firmer yes from somebody at home.',
          'Try ten minutes instead of an hour. If even that cannot be found, something has to come off your day.',
        ],
      },
    },
  },
  {
    id: 'shift-sleep-plan',
    toolType: 'lib_shift_sleep_plan',
    why: 'After a night shift, everything gets in the way of sleep: light, noise, other people. Decide now, while you are awake enough to think, and then you only have to follow it.',
    scene: 'Amara has three nights in a row this week. Last time she slept for four hours a day and cried at work.',
    careful: 'If you have bipolar disorder or epilepsy, make this plan with your doctor, because losing sleep can make you ill. If you have nodded off while driving, do not drive home from nights, and see a doctor soon.',
    basis: 'Guidance for shift workers from sleep specialists',
    ask: [
      [
        when('when', 'When is your next night shift?'),
        write('before', 'When will you sleep before it?', { eg: 'From three until half past four.' }),
      ],
      [
        one('home', 'How will you get home when you are tired?', ['Bus or train', 'A lift', 'Sleep first, then drive', 'I walk'], { own: true, eg: 'A lift' }),
        write('bed', 'When will you be in bed?', { eg: 'By half past eight. No tidying up first.' }),
      ],
      [
        write('wakes', 'What usually wakes you, and what will you do about it?', { eg: 'Light and the phone. Eye mask, and only the school can ring.' }),
        write('tell', 'Who will you tell your sleeping hours?', { optional: true, eg: 'My sister. She does the school run.' }),
      ],
    ],
    go: {
      title: 'Your plan',
      rows: [
        { label: 'Sleep before the shift', from: 'before' },
        { label: 'Caffeine', text: 'Only in the first half of the shift.' },
        { label: 'Getting home', from: 'home' },
        { label: 'In bed', from: 'bed' },
        { label: 'What wakes you', from: 'wakes' },
        { label: 'Who knows', from: 'tell' },
      ],
      askAfter: 1440,
    },
    after: [[
      one('was', 'How did you sleep after the shift?', ['Longer than usual', 'About the same', 'Worse'], { eg: 'Longer than usual' }),
      write('noticed', 'What woke you, or what helped?', { optional: true, eg: 'The eye mask helped. The bin lorry did not.' }),
    ]],
    found: {
      title: 'Your sleep after the shift',
      rows: [
        { label: 'How it was', from: 'was' },
        { label: 'What you noticed', from: 'noticed' },
        { label: 'What you did about waking', from: 'wakes' },
      ],
      next: {
        by: 'was',
        texts: [
          'Keep this plan for the next nights exactly as it is.',
          'Change one thing only. Start with the one that woke you first.',
          'Add a second sleep before the next shift. If it goes on for weeks, tell a doctor.',
        ],
      },
    },
  },
];
