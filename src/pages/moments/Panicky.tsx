import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, CornerUpLeft, Eye, Heart, History, MapPin, MessageSquare, PenLine, Stethoscope, Waves, Wind } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';

const FELT_BEFORE = { field: 'before', options: [0] };

/**
 * Panic: first ask whether they have felt this before, because a first attack
 * needs a doctor. Then let it rise and fall instead of fighting it, which is how
 * panic is treated. The words were reviewed by a clinician: change them only
 * with another review. Breathing appears only for "can't get enough air".
 */
export default function Panicky() {
  usePageMeta({ title: 'Body feels panicky', description: 'Short steps for a panic attack: when to get checked, how to let it rise and fall, and what helps with a pounding heart, short breath or dizziness.' });
  const { t } = useTranslation('moments');
  const say = useSay();
  const { user } = useAuth();
  return (
    <GuidedStepsMoment
      momentId="panicky" route="/moments/panicky" resumeTitle="Body feels panicky" toolType="panicky_write" savesOnlyWriting
      headingPlain={t('panicky.headingPlain')} headingEmphasis={t('panicky.headingEmphasis')}
      subtitle="" howItWorks=""
      safetyNote={<UrgentHelpLine text={t('racing_heart.safety')} linkLabel={t('racing_heart.safetyLink')} />}
      steps={[
        {
          icon: History, label: 'Have you felt this before?', body: 'Pick the closest answer.', kind: 'choice', field: 'before', single: true,
          options: ['Yes, it feels like the other times', 'No, this is the first time', 'It feels different this time'],
        },
        { icon: Stethoscope, label: 'Get checked', body: "It may be panic, but you can't be sure on your own. Call a doctor or a health line now. While you wait, sit down and stay near someone if you can.", when: { field: 'before', options: [1, 2], unanswered: true }, urgent: true, notAPlan: true, doneLabel: 'Okay', waitForTap: true },
        { icon: MessageSquare, label: 'Name it', body: 'Say it out loud if you can: "This is panic. It feels awful, and it will pass."', when: FELT_BEFORE, doneLabel: 'I said it', waitForTap: true },
        { icon: Waves, label: 'Let it be there', body: "You don't have to make it stop. Loosen your hands and shoulders, and let it rise and fall.", when: FELT_BEFORE, durationSeconds: 30 },
        { icon: MapPin, label: 'Stay, if the place is safe', body: 'Sit down or lean on something. Leaving brings relief, but staying a little longer shows you that it passes.', when: FELT_BEFORE, doneLabel: 'Okay', waitForTap: true },
        {
          icon: Activity, label: 'What’s strongest right now?', body: 'We’ll start with what helps that most.', kind: 'choice', field: 'sensation', when: FELT_BEFORE,
          options: ['My heart is pounding', "I can't get enough air", 'I feel dizzy or unreal', 'I feel something terrible will happen'],
          optionTags: ['For a pounding heart', 'For short breath', 'For feeling dizzy', 'For the fear'],
          optionKeywords: [
            ['heart', 'pulse', 'pounding', 'racing', 'palpitat', 'thump', 'chest'],
            ['breath', 'breathe', 'breathing', 'air', 'choking', 'suffocat', 'throat'],
            ['dizzy', 'faint', 'unreal', 'spinning', 'lightheaded', 'light headed', 'detached', 'tingl', 'shaky', 'shaking', 'numb'],
            ['die', 'dying', 'terrible', 'going mad', 'crazy', 'lose control', 'losing control', 'something bad', 'doom', 'scared', 'afraid', 'fear', 'terrified'],
          ],
        },
        { icon: Heart, label: 'Let it beat', body: 'Adrenaline makes your heart beat hard, as it does when you run upstairs. Try not to keep checking your pulse.', when: FELT_BEFORE, onlyFor: [0], doneLabel: 'Okay', waitForTap: true },
        { icon: Wind, label: 'Breathe gently, not deeply', body: 'In for four, out for six. Big breaths can make you dizzier. Stop if it feels worse.', kind: 'breath', durationSeconds: 40, when: FELT_BEFORE, onlyFor: [1] },
        { icon: Eye, label: 'Look at one thing near you', body: 'Describe it out loud: its colour, its edges, what it is made of. Then choose another.', when: FELT_BEFORE, onlyFor: [2], doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'What is the fear telling you?', body: 'Write what it says will happen. Then write what happened the last time it said that.', kind: 'write', field: 'fear', notAPlan: true, placeholder: 'It says… Last time…', when: FELT_BEFORE, onlyFor: [3] },
        { icon: CornerUpLeft, label: 'Go back to what you were doing', body: 'Pick up the next ordinary thing, even if you still feel shaky.', when: FELT_BEFORE, doneLabel: 'Okay', waitForTap: true },
      ]}
      endNote={(picked) => picked.before?.includes(0) ? (
        <>
          <p>{say("Feeling shaky or tired afterwards is normal. When you're ready, write down what really happened.")}</p>
          {user && <p className="mt-2"><Link to="/tools?tool=panic-record" className="font-semibold text-forest underline underline-offset-4">{say('Open the panic record')}</Link></p>}
        </>
      ) : <p>{say('Please speak to a doctor today, even if it has passed.')}</p>}
    />
  );
}
