import { Bed, CalendarDays, CloudRain, GlassWater, Heart, MessageCircle, PenLine, Phone, Stethoscope, Sunset, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSay } from '@/i18n/plain';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

// Someone who doesn't want to be here is led to a person, and sees no other step.
const ABLE = { field: 'now', options: [0, 1], unanswered: true };

/**
 * Low mood: first ask how bad it is, then name it and do one small real thing.
 * The words were reviewed by a clinician: change them only with another review.
 */
export default function Low() {
  usePageMeta({ title: 'Feeling low', description: 'For low days: name what is weighing on you, do one small thing, and know when to tell a doctor or therapist.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="low" route="/moments/low" resumeTitle="Feeling low" toolType="moment_low"
      headingPlain="Feeling" headingEmphasis="low"
      subtitle="Small actions often lift mood before motivation arrives."
      howItWorks="Name what is weighing on you, do one small thing, then plan what comes next."
      steps={[
        {
          icon: Heart, label: 'How is it right now?', body: 'Pick the closest answer.', kind: 'choice', field: 'now', single: true,
          options: ["Low, but I'm getting through", 'I can hardly do anything', "I don't want to be here"],
        },
        { icon: Phone, label: 'You need a person, not an exercise', body: 'If you might act on this, call emergency services or a crisis line now. If you can, tell someone near you: "I\'m not safe on my own."', when: { field: 'now', options: [2] }, getHelp: true, tellsTherapist: true, notAPlan: true, waitForTap: true },
        {
          icon: CloudRain, label: 'What kind of low is it?', body: 'Pick any that fit. There is no wrong answer.', kind: 'choice', field: 'kind', when: ABLE,
          options: ['Worn out', 'Flat, nothing feels worth it', 'Sad about something', 'Not sure'],
          optionTags: ['For worn out', 'For flat', 'For sad', 'For not sure'],
          optionKeywords: [['tired', 'exhausted', 'worn', 'drained', 'no energy', 'burnt out', 'burned out'], ['flat', 'empty', 'pointless', 'nothing', 'unmotivated', 'bored', 'grey'], ['sad', 'upset', 'lost', 'miss', 'hurt', 'crying', 'disappointed'], ['not sure', "don't know", 'no idea']],
        },
        { icon: GlassWater, label: 'Only the basics', body: 'Drink something. Eat something, if you can. Open a curtain. One of them is enough for now.', when: { field: 'now', options: [1] }, doneLabel: 'Done', waitForTap: true },
        { icon: Bed, label: 'Rest, with an end', body: 'Lie down or sit for ten minutes. Set an alarm, then decide what comes next.', when: ABLE, onlyFor: [0], doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'What is sitting on you today?', body: 'A few words is enough. Name it as plainly as you can.', kind: 'write', field: 'weight', placeholder: 'Today it is…', when: ABLE, onlyFor: [2, 3] },
        { icon: MessageCircle, label: 'Let one person know', body: 'Choose someone who is kind to you. You could write: "I\'m having a sad day. No need to fix it."', when: ABLE, onlyFor: [2], doneLabel: 'Done', waitForTap: true },
        { icon: Timer, label: 'Pick one small thing', body: "Do it now, then come back. Two minutes counts. It doesn't have to feel good.", kind: 'choice', field: 'action', options: ['Shower or change clothes', 'Eat or drink something', 'Step outside for ten minutes', 'Message someone', 'Clear one small surface'], when: ABLE, forOption: [1] },
        { icon: Sunset, label: 'What comes next today?', body: 'One small thing, and when. It can be a meal, a call or an early night.', kind: 'write', field: 'next', placeholder: 'Next I will…', when: ABLE },
        { icon: CalendarDays, label: 'Has it been like this most days for two weeks or more?', body: 'Pick the closest answer.', kind: 'choice', field: 'weeks', single: true, options: ['Yes', 'No', 'Not sure'], when: ABLE },
        { icon: Stethoscope, label: 'Tell a doctor or therapist', body: 'Depression can be treated. You could say: "I\'ve been low most days for a while, and it\'s getting in the way."', when: { field: 'weeks', options: [0, 2] }, notAPlan: true, doneLabel: 'Okay', waitForTap: true },
      ]}
      endNote={() => (
        <>
          <p>{say("You don't have to feel better yet. If it gets worse, or you feel unsafe, use Get help now.")}</p>
          <p className="mt-2"><Link to="/get-help" className="font-semibold text-forest underline underline-offset-4">{say('Get help now')}</Link></p>
        </>
      )}
    />
  );
}
