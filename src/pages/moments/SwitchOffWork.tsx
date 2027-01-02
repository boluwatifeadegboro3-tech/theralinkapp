import { Archive, Briefcase, CalendarClock, DoorClosed, Eye, MessageSquare, PenLine, Sun, Users } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/**
 * Work is over but the mind is still there: write down the one thing that is
 * holding on, put work out of sight, make an edge, then begin the evening.
 */
export default function SwitchOffWork() {
  usePageMeta({ title: "I can't switch off from work", description: 'Small steps for when work follows you home: write down what is still there, put it away, and begin your evening.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="switch-off-work" route="/moments/switch-off-work" resumeTitle="I can't switch off from work" toolType="switch_off_work"
      headingPlain="When work" headingEmphasis="follows you home" subtitle="" howItWorks=""
      steps={[
        {
          icon: Briefcase, label: 'What is still at work?', body: 'Pick any that fit.', kind: 'choice', field: 'still_there',
          options: ["Something I haven't finished", 'Something that went wrong', 'Something that is coming tomorrow', 'A person there', 'Something I saw that was hard'],
          optionKeywords: [['finish', 'not done', 'behind', 'deadline', 'unfinished'], ['mistake', 'wrong', 'error', 'forgot'], ['tomorrow', 'meeting', 'presentation', 'next day'], ['boss', 'manager', 'colleague', 'customer', 'argument'], ['accident', 'patient', 'died', 'saw', 'child']],
        },
        { icon: PenLine, label: "Something I haven't finished", body: 'Write what it is, and the first thing you will do with it tomorrow, so clearly that someone else could do it. Now somebody is looking after it.', kind: 'write', field: 'unfinished', onlyFor: [0] },
        { icon: Eye, label: 'Something that went wrong', body: 'Write what happened in one sentence, as somebody would who was only watching. Then: what will you do about it, and when? If nothing can be done, write "nothing to do tonight".', kind: 'write', field: 'went_wrong', onlyFor: [1] },
        { icon: CalendarClock, label: 'Something that is coming tomorrow', body: 'Write the one thing that you want to have ready. If it takes less than ten minutes, do it now. If not, decide when tomorrow. Nothing more tonight.', kind: 'write', field: 'tomorrow', onlyFor: [2] },
        { icon: MessageSquare, label: 'A person there', body: "Write the sentence that you would like to say to them. Don't send it. Now this talk is over for this evening. If it is still true in two days, you can say it then.", kind: 'write', field: 'to_them', onlyFor: [3], notAPlan: true },
        { icon: Users, label: 'Something I saw that was hard', body: "You don't have to work on this alone. Who was there, or who would understand? Write a name, and when you will talk to them. If the pictures keep coming back, tell a doctor or therapist.", kind: 'write', field: 'talk_to', onlyFor: [4] },
        { icon: Archive, label: 'Put it away', body: "Put the phone, the bag or the computer where you can't see it. Shut something: a door, a drawer, a lid.", doneLabel: 'Done', waitForTap: true },
        { icon: DoorClosed, label: 'Make an edge', body: 'Pick one and do it now.', kind: 'choice', field: 'edge', options: ['Change your clothes', 'Wash your hands and face slowly', 'Walk once round the building', 'One song, standing up'] },
        { icon: Sun, label: 'What do you want from this evening?', body: 'Write one thing that is not work, and not housework. It can be small.', kind: 'write', field: 'evening' },
      ]}
      endNote={() => say("That's it for today. If a thought about work comes back, write down three words and tell it \"tomorrow\". If this is every evening, it may be the work that is too much, and not you.")}
    />
  );
}
