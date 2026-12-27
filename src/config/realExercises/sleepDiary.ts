import type { Finding } from '@/lib/sleepDiary';

/** Shown through read(). A finding with a time in it is worded in SleepDiary.tsx. */
export const DIARY_INTRO = {
  why: 'A bad night colours how you remember the whole week. One minute each morning shows what is really going on, and which one change is worth making.',
  careful: 'Skip the diary if writing about sleep makes you worry about it more. If you gasp in your sleep, or struggle to stay awake in the day, see a doctor.',
  basis: 'CBT for insomnia, which sleep doctors recommend first',
  example: [
    { label: 'Turned the light off', text: '11:30' },
    { label: 'Fell asleep', text: '30 to 60 minutes' },
    { label: 'Awake in the night', text: 'Under 30 minutes' },
    { label: 'Got up', text: '7:15' },
    { label: 'What may have played a part', text: 'Phone or TV in bed' },
    { label: 'After seven nights', text: 'I got up at very different times. My one change was to get up by 7:15 every day.' },
  ],
};

export const FACTOR_CHANGES = [
  'Have your last coffee, tea or energy drink before midday.',
  'Leave out alcohol this week, or have less and earlier. If you drink every day, ask a doctor before you stop.',
  'Keep naps under 30 minutes and before three in the afternoon.',
  'Charge your phone outside the bedroom, or across the room.',
  'Write your worries down two hours before bed, with one next step for each.',
  'Eat your main meal at least three hours before bed. Keep anything later small.',
];

type Fixed = Exclude<Finding['kind'], 'get_up'>;
export const FINDINGS: Record<Fixed, { out: string; means: string; change: string }> = {
  factor: {
    out: 'It was there on most of your poor nights, and on few of the others.',
    means: 'That does not prove it was the cause, but it is worth testing for a week.',
    change: '',
  },
  falling_asleep: {
    out: 'On most nights it took you a long time to fall asleep.',
    means: 'Lying awake teaches your body that bed is a place to be awake. Going to bed only when you are sleepy starts to undo that.',
    change: 'Go to bed when your eyes are heavy, not because of the clock. If you are still awake after what feels like 20 minutes, get up and do something quiet until you are sleepy.',
  },
  awake: {
    out: 'On most nights you were awake for a long time after falling asleep.',
    means: 'Waking is normal. It is the trying to get back to sleep that keeps you awake.',
    change: 'If you are awake for what feels like 20 minutes, go to another room, keep the light low and do something dull. Go back when you are sleepy.',
  },
  unrefreshed: {
    out: 'Most mornings you did not feel rested, whatever your nights looked like.',
    means: 'Sleep that does not refresh you can have a medical cause, such as sleep apnoea, low iron or a medicine. It can also come with low mood.',
    change: 'Book a visit to a doctor this week, and show them your seven nights.',
  },
  steady: {
    out: 'Your nights were fairly steady, and nothing stood out as the cause of the harder ones.',
    means: 'That is good to know. One poor night in between is ordinary, and does not need fixing.',
    change: 'Keep getting up at about the same time. If a bad night comes, change nothing the next day.',
  },
};
export const GET_UP_MEANS = 'Sleeping in after a bad night feels kind, but it can leave you less sleepy the next evening. A steady morning helps your next night.';
export const DOCTOR_LINE = 'If you gasp in your sleep, or struggle to stay awake in the day, see a doctor.';
/** People for whom a fixed rise time needs advice first. */
export const GET_UP_CARE = 'If you work nights, have a new baby, or have bipolar disorder or epilepsy, ask your doctor or therapist before you change your sleep times.';
