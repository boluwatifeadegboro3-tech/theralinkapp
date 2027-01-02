import { CalendarClock, CircleHelp, HeartPulse, ListChecks, Mail, PenLine, Puzzle, ShieldCheck } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

/**
 * Waiting for an answer nobody can hurry: when it can come, when to look, what
 * to do if it is not the one you want, then something else for now. Approved by
 * a clinician: change the words only with another review.
 */
export default function WaitingForNews() {
  usePageMeta({ title: "I'm waiting for news", description: 'Small steps for waiting for results, a decision or an answer: know when it can come, choose when to look, and make the next hour easier.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="waiting-for-news" route="/moments/waiting-for-news" resumeTitle="I'm waiting for news" toolType="waiting_for_news"
      headingPlain="When you are" headingEmphasis="waiting for news"
      subtitle="You cannot make the answer come sooner. You can make the next hour easier." howItWorks=""
      safetyNote={<UrgentHelpLine text={say('If you are waiting for medical results and you suddenly feel much worse, do not wait. Get help now.')} linkLabel={say('Get help now')} />}
      steps={[
        {
          icon: CircleHelp, label: 'What are you waiting for?', body: 'Pick any that fit.', kind: 'choice', field: 'waiting',
          options: ['Medical results', 'A job, an exam or a decision', 'An answer from someone', 'Something else'],
          optionKeywords: [['medical', 'results', 'scan', 'biopsy', 'blood test', 'doctor', 'hospital'], ['job', 'interview', 'exam', 'decision', 'application', 'visa', 'court'], ['answer', 'reply', 'text', 'message', 'call back'], ['something else', 'other']],
        },
        { icon: CalendarClock, label: 'When will you know?', body: 'Write the latest day you could hear, and who you will ring if you have not. If you do not know, your step for today is to ask.', kind: 'write', field: 'when', placeholder: 'By… If not, I will ring…' },
        { icon: HeartPulse, label: 'If you feel worse', body: 'If something new appears or you feel worse, ring your doctor. You do not have to wait for the date.', onlyFor: [0], doneLabel: 'Okay', waitForTap: true, notAPlan: true },
        { icon: ShieldCheck, label: 'You have done your part', body: 'Nothing you do today changes what is decided now. You are off duty.', onlyFor: [1], doneLabel: 'Okay', waitForTap: true, notAPlan: true },
        { icon: Mail, label: 'What the silence means', body: 'You do not know yet. It may have nothing to do with you. If you need to ask, ask once, and then put the phone down.', onlyFor: [2], doneLabel: 'Okay', waitForTap: true },
        { icon: ListChecks, label: 'Choose when you will look', body: 'Write two times today. In between, turn off everything except the call that matters.', kind: 'write', field: 'look', placeholder: 'I will look at… and at…' },
        { icon: PenLine, label: 'If the answer is not the one you want', body: 'Write the first thing you would do, and who you would ring. Then it is written down, and you do not have to go through it again tonight.', kind: 'write', field: 'plan', placeholder: 'First I would…' },
        { icon: Puzzle, label: 'Something that needs all of you', body: 'Pick something a little difficult, with a clear next step, such as cooking something new, a puzzle, or mending something. Stay with it for twenty minutes.', doneLabel: 'I have picked something', waitForTap: true },
      ]}
      endNote={() => say('That is enough for now. If you start again, look at what you wrote. If you are not sleeping or eating while you wait, tell a doctor.')}
    />
  );
}
