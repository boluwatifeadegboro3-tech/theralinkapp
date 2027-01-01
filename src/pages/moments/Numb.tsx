import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Clock, Heart, Pill, ShieldCheck, Snowflake, Stethoscope } from 'lucide-react';
import { useSay } from '@/i18n/plain';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * Numbness: strong sensation and small contact with what still matters. It can
 * also have a medical cause, so that is said first. The words were reviewed by a
 * clinician: change them only with another review.
 */
export default function Numb() {
  usePageMeta({ title: 'Feeling numb', description: 'For numb moments: wake up your senses, name one thing you still care about, and do one small thing linked to it.' });
  const { t } = useTranslation('moments');
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="numb" route="/moments/numb" resumeTitle="Feeling numb" toolType="numb_write"
      headingPlain="Feeling" headingEmphasis="numb"
      subtitle="You do not have to force a feeling."
      howItWorks="A strong sensation and a small act linked to what you care about can help you reconnect."
      safetyNote={<UrgentHelpLine text={say('If part of your body has suddenly gone numb or weak, or your face or speech has changed, call emergency services now.')} linkLabel={t('racing_heart.safetyLink')} />}
      steps={[
        {
          icon: Clock, label: 'When did the numbness start?', body: 'Pick any that fit.', kind: 'choice', field: 'started',
          options: ['After something hard', 'Slowly, over weeks', 'Today, out of nowhere', 'After starting or changing a medicine', 'Not sure'],
          optionTags: ['For after something hard', 'For over weeks', 'For today', 'For a medicine', 'For not sure'],
          optionKeywords: [['after', 'happened', 'loss', 'shock', 'death', 'breakup', 'trauma'], ['weeks', 'months', 'slowly', 'for a while', 'ages', 'long time'], ['today', 'this morning', 'suddenly', 'out of nowhere'], ['medicine', 'medication', 'meds', 'tablet', 'pill', 'antidepressant', 'ssri', 'dose'], ['not sure', "don't know"]],
        },
        { icon: ShieldCheck, label: 'This can happen', body: "Many people feel numb after something hard. You don't have to feel it all today.", onlyFor: [0], notAPlan: true, doneLabel: 'Okay', waitForTap: true },
        { icon: Pill, label: 'Ask before you stop', body: "Some medicines can dull feelings. Don't stop on your own. Ask the doctor or pharmacist who knows your medicines.", onlyFor: [3], notAPlan: true, doneLabel: 'Okay', waitForTap: true },
        { icon: Snowflake, label: 'Wake up your senses', body: 'Pick one for thirty seconds: hold something cold, taste something strong like mint or lemon, or stamp your feet and shake out your hands. Skip it if it feels unpleasant.', durationSeconds: 30 },
        { icon: Heart, label: 'One thing you still care about, even a little?', body: 'A person, a pet, a show, a place. It does not need to feel strong. If nothing comes, write "nothing yet". That is an answer too.', kind: 'write', field: 'care', placeholder: 'I still care about…' },
        { icon: ArrowRight, label: 'One small thing linked to it, in the next ten minutes', body: 'Send a photo, step outside, put the song on. Write what you will do.', kind: 'write', field: 'small_act', placeholder: 'In the next ten minutes I will…' },
        { icon: Stethoscope, label: 'Tell someone who can help', body: 'Numbness that builds over weeks is worth talking about with a doctor or therapist. Write who you will tell, and when.', kind: 'write', field: 'tell', placeholder: 'I will tell… on…', onlyFor: [1, 4] },
      ]}
      endNote={() => (
        <>
          <p>{say("No need to force a feeling. If numbness lasts for weeks, talk to your doctor or therapist. If you don't want to be alive, use Get help now.")}</p>
          <p className="mt-2"><Link to="/get-help" className="font-semibold text-forest underline underline-offset-4">{say('Get help now')}</Link></p>
        </>
      )}
    />
  );
}
