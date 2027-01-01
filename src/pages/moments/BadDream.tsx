import { Hand, HeartPulse, Lamp, MapPin, MessageSquare, Moon, PenLine, Eye, History } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/**
 * Just woken by a bad dream: find the room again, then one step for what it is
 * like now. Nobody is ever asked to describe the dream. Approved by a
 * clinician: change the words only with another review.
 */
export default function BadDream() {
  usePageMeta({ title: 'I had a bad dream', description: 'Small steps for after a nightmare: find out where you are, let your body settle, and take your time before you sleep again.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="bad-dream" route="/moments/bad-dream" resumeTitle="I had a bad dream" toolType="bad_dream_note" savesOnlyWriting
      headingPlain="You are awake." headingEmphasis="It was a dream."
      subtitle="" howItWorks=""
      safetyNote={<UrgentHelpLine text={say('If someone or something in your home is putting you in danger right now, leave this and get help.')} linkLabel={say('Get help now')} />}
      steps={[
        { icon: Lamp, label: 'Put on a light', body: 'A small one is enough. Look around the room slowly until you know where you are.', doneLabel: 'Done', waitForTap: true },
        { icon: MapPin, label: 'Say where you are', body: 'Out loud or in your head: "I am in my room. It is night. That was a dream, and it has stopped."', doneLabel: 'I said it', waitForTap: true },
        { icon: Hand, label: 'Feel something solid', body: 'Put both feet on the floor. Touch the wall or the edge of the bed. Have some water if it is near.', doneLabel: 'Done', waitForTap: true },
        {
          icon: MessageSquare, label: 'What is it like now?', body: 'Pick any that fit.', kind: 'choice', field: 'now',
          options: ['My heart is racing', 'I keep seeing it', 'It was about something that really happened', 'I am afraid to go back to sleep'],
          optionKeywords: [['heart', 'racing', 'pounding', 'shaking', 'sweating'], ['seeing', 'picture', 'image', 'replaying'], ['really happened', 'real', 'memory', 'happened to me'], ['afraid', 'scared', 'back to sleep', 'come back']],
        },
        { icon: HeartPulse, label: 'Let your body catch up', body: 'Your body was frightened as if it was real. It does not know yet that it is over. Sit still, and let it slow down by itself. It will.', onlyFor: [0], doneLabel: 'Okay', waitForTap: true },
        { icon: Eye, label: 'Give your eyes something else', body: 'Find five things in the room that were not in the dream. Look at each one for a moment.', onlyFor: [1], doneLabel: 'Done', waitForTap: true },
        { icon: History, label: 'That was then', body: 'Name three things that are different now: where you are, how old you are, who is near. You do not have to go over the dream tonight.', onlyFor: [2], doneLabel: 'Done', waitForTap: true },
        { icon: Lamp, label: 'You do not have to sleep yet', body: 'Sit up with the light on, and do something gentle for a while. A calm voice in the room can help, such as a radio or an audiobook. Go back when you are sleepy.', onlyFor: [3], doneLabel: 'Okay', waitForTap: true },
        { icon: PenLine, label: 'What would you like to remember in the morning?', body: 'Write one line if you want to, or skip it. Leave out the dream itself.', kind: 'write', field: 'morning', placeholder: 'In the morning…', notAPlan: true },
        { icon: Moon, label: 'Turn the pillow over', body: 'Lie down on your other side, with the light as you like it. If the dream comes back, you know what to do.', doneLabel: 'Okay', waitForTap: true },
      ]}
      endNote={() => say('If a bad dream keeps coming back, it can be treated. By day, the Toolkit has an exercise for changing how it ends. If it is about something that really happened to you, do that with a therapist.')}
    />
  );
}
