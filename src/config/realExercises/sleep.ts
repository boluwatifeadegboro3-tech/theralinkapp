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
];
