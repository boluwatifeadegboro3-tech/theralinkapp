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

/** One small win: shrink a stuck day to a single five-minute task. */
export function OneSmallWin() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'one_small_win',
        title: 'One small win',
        summary: 'When everything feels like too much, pick one task you can finish in about five minutes.',
        howTo: [
          'List what is weighing on you, without sorting it.',
          'Pick the one that would take about five minutes.',
          'Do only that, then stop if you want to.',
          'Notice that you finished something, however small.',
        ],
        fields: [
          { id: 'list', label: 'What is on your mind to do?', hint: 'A quick list is fine.' },
          { id: 'pick', label: 'Which one could you finish in about five minutes?' },
          { id: 'after', label: 'Once it is done, how do you feel?', options: ['A bit lighter', 'About the same', 'Ready for one more', 'I did not get to it, and that is okay'] },
        ],
      }}
    />
  );
}

/** Reach out: draft a short, low-pressure message to someone you trust. */
export function ReachOutDraft() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'reach_out_draft',
        title: 'Reach out',
        summary: 'Draft a short, low-pressure message to someone, so getting back in touch feels easier.',
        howTo: [
          'Think of one person who feels safe to contact.',
          'Pick how much you want to share. A simple hello is enough.',
          'Write the message here, then copy it to send when you are ready.',
        ],
        fields: [
          { id: 'who', label: 'Who would you like to reach out to?' },
          { id: 'kind', label: 'What kind of message?', options: ['Just saying hello', 'Suggesting we meet up', 'Telling them I am finding things hard', 'Saying thank you'] },
          { id: 'message', label: 'Write your message', hint: 'For example: "Hey, I was thinking of you. Fancy a catch-up this week?"' },
        ],
      }}
    />
  );
}
