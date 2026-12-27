import { GuidedWorksheet } from './GuidedWorksheet';

/** Butterfly tapping: slow alternating taps that help a racing body settle. */
export function ButterflyTap() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'butterfly_tap',
        title: 'Butterfly tap',
        summary: 'Slow, alternating taps on your shoulders give an anxious body a steady rhythm to follow.',
        howTo: [
          'Cross your arms over your chest so each hand rests on the opposite shoulder.',
          'Tap left, then right, slowly, about one tap a second.',
          'Breathe out a little longer than you breathe in while you tap.',
          'Keep going for one to two minutes, then rest your hands and notice your body.',
        ],
        fields: [
          { id: 'before', label: 'Before you start, how strong is the feeling?', options: ['Very strong', 'Strong', 'Medium', 'Mild'] },
          { id: 'after', label: 'After tapping, how strong is it now?', options: ['Stronger', 'About the same', 'A little softer', 'Much softer'] },
          { id: 'note', label: 'Anything you noticed?', hint: 'Optional. For example, where you felt it ease.' },
        ],
      }}
    />
  );
}

/** Park a worry: write it down and choose a set time to come back to it. */
export function ParkTheWorry() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'park_the_worry',
        title: 'Park the worry',
        summary: 'Write the worry down and give it a set time later, so it does not need your attention right now.',
        howTo: [
          'Write the worry in one sentence.',
          'Decide whether you can do something about it today.',
          'If not, choose a short time later to think it through properly.',
          'Each time it returns before then, remind yourself it is parked.',
        ],
        fields: [
          { id: 'worry', label: 'What is the worry, in one sentence?' },
          { id: 'action', label: 'Is there anything you can do about it today?', options: ['Yes, one small thing', 'Not today', 'I am not sure'] },
          { id: 'when', label: 'When will you come back to it?', options: ['This evening', 'Tomorrow morning', 'At my next session', 'At my worry time'] },
          { id: 'step', label: 'If there is one small thing, what is it?', hint: 'Optional.' },
        ],
      }}
    />
  );
}

