import { Bed, Clock, DoorOpen, Hand, Lamp, ListChecks, Moon, PenLine, Sunrise } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/** Cannot sleep, or woken in the night: the advice agrees with the Library (calm, stay; frustrated, get up). Approved by a clinician: find what is keeping you awake, empty your head onto the page, close the list and set up the room. */
export default function CantSleep() {
  usePageMeta({ title: 'I can\'t sleep', description: 'When you cannot sleep: find what is keeping you awake, empty your head onto the page, and set the room up for rest.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="cant_sleep" route="/moments/cant-sleep" resumeTitle="I can't sleep" toolType="cant_sleep_write"
      headingPlain="When you" headingEmphasis="can't sleep"
      subtitle="You do not have to force sleep. You only need to make it easier to come."
      howItWorks="Writing thoughts down and giving them a time tomorrow tells your mind they are held, and a calm, dim room helps your body follow."
      steps={[
        {
          icon: Moon, label: 'What is keeping you awake?', body: 'Pick any that fit.', kind: 'choice', field: 'reason',
          options: ['My mind will not switch off', 'Worry about tomorrow', 'My body feels restless', 'I just cannot drop off', 'I woke up and cannot get back to sleep'],
          optionTags: ['For a busy mind', 'For worry about tomorrow', 'For a restless body', 'For not dropping off', 'For waking in the night'],
          optionKeywords: [['mind', 'thoughts', 'thinking', 'switch off', 'replaying', 'busy'], ['tomorrow', 'morning', 'work', 'exam', 'interview', 'meeting', 'worry'], ['body', 'restless', 'legs', 'twitchy', 'hot', 'uncomfortable', 'tense'], ['drop off', 'just awake', 'wide awake', 'no reason', 'not tired'], ['woke', 'woken', 'back to sleep', 'middle of the night', '3am']],
        },
        { icon: PenLine, label: 'Empty your head onto the page', body: 'Write everything on your mind as a list. You do not need to solve any of it tonight.', kind: 'write', field: 'dump', placeholder: 'On my mind…', onlyFor: [0, 1] },
        { icon: ListChecks, label: 'Close the list', body: 'For each item, think "tomorrow" or a time you will deal with it. Then turn your screen face down. It is held now.', onlyFor: [0, 1], doneLabel: 'Done', waitForTap: true },
        { icon: Sunrise, label: 'Your first step tomorrow', body: 'Write the first thing you will do about it in the morning. Then it can wait until then.', kind: 'write', field: 'tomorrow', placeholder: 'First thing tomorrow I will…', onlyFor: [1] },
        { icon: Hand, label: 'Tense and let go', body: 'Squeeze your feet for five seconds, then let go. Move up: legs, hands, shoulders, face. Notice the difference each time.', onlyFor: [2], durationSeconds: 40 },
        { icon: Moon, label: 'This is night thinking', body: 'Everyone wakes in the night. Do not check the time. Things look worse now than they will at nine in the morning, so nothing has to be decided.', onlyFor: [4], doneLabel: 'Okay', waitForTap: true },
        { icon: DoorOpen, label: 'Walk through a place you know', body: 'Think of a house you know well. Go in through the door and walk slowly from room to room. Notice small things. If your mind wanders off, go back to the last room.', onlyFor: [4], doneLabel: 'Done', waitForTap: true },
        { icon: Bed, label: 'Stop trying to sleep', body: 'Trying hard keeps you awake. Lie comfortably and let yourself rest. If you feel calm, stay. If you are getting cross with it, that is the moment to get up.', onlyFor: [3], doneLabel: 'Okay', waitForTap: true },
        { icon: Lamp, label: 'Make the room sleep-friendly', body: 'Dim the light, make the room a little cooler, and put your phone out of reach.', doneLabel: 'Done', waitForTap: true },
        { icon: Clock, label: 'If you are still awake', body: 'If it feels like twenty minutes, get up and do something dull in low light until you feel sleepy. Do not check the clock. If getting up is not safe for you, sit up in bed with a small light.' },
      ]}
      endNote={() => say('Sleep comes more easily when you stop chasing it. If most nights are like this for more than a month, a doctor can help. Ask about CBT for insomnia.')}
    />
  );
}
