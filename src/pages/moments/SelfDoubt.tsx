import { useTranslation } from 'react-i18next';
import { Award, Clock, Compass, HeartHandshake, MessageSquareText, Scale, Users } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** I'm doubting myself — write the doubt, check it, answer it kindly. */
export default function SelfDoubt() {
  usePageMeta({
    title: 'Doubting myself',
    description:
      'Work through self-doubt: write the thought down, check whether it is a fact or a feeling, then answer it the way you would answer a friend.',
  });
  const { t } = useTranslation('moments');
  return (
    <GuidedStepsMoment
      momentId="self_doubt"
      route="/moments/self-doubt"
      resumeTitle="Doubting myself"
      toolType="self_doubt_reframe"
      headingPlain={t('self_doubt.headingPlain')}
      headingEmphasis={t('self_doubt.headingEmphasis')}
      subtitle={t('self_doubt.subtitle')}
      howItWorks={t('self_doubt.howItWorks')}
      steps={[
        { icon: MessageSquareText, label: t('self_doubt.step1Label'), body: t('self_doubt.step1Body'), kind: 'write', field: 'doubt', placeholder: t('self_doubt.step1Placeholder') },
        {
          icon: Compass, label: 'What is it about?', body: 'Pick any that fit.', kind: 'choice', field: 'about',
          options: ['Whether I can do something', 'Whether I am good enough', 'A decision I made', 'What others think of me'],
          optionTags: ['For whether you can do it', 'For good enough', 'For a decision', 'For what others think'],
          optionKeywords: [['can do', 'able', 'manage', 'cope', 'task', 'job', 'exam', 'interview'], ['good enough', 'not enough', 'worthless', 'failure', 'useless'], ['decision', 'choice', 'chose', 'decided', 'regret', 'wrong call'], ['others', 'people', 'think of me', 'judge', 'laughing', 'they']],
        },
        { icon: Scale, label: t('self_doubt.step2Label'), body: t('self_doubt.step2Body'), doneLabel: 'Okay', waitForTap: true },
        { icon: Award, label: t('self_doubt.step4Label'), body: t('self_doubt.step4Body'), kind: 'write', field: 'evidence', placeholder: t('self_doubt.step4Placeholder'), forOption: [0, 1] },
        { icon: Clock, label: 'Good enough for then', body: 'You decided with what you knew at the time. What did you know then? What would you do with what you know now?', kind: 'write', field: 'decision', placeholder: 'Then I knew… Now I will…', onlyFor: [2] },
        { icon: Users, label: 'Mind reading check', body: 'What have they actually said or done? Most people are thinking about themselves far more than about you.', onlyFor: [3], doneLabel: 'Okay', waitForTap: true },
        { icon: HeartHandshake, label: t('self_doubt.step3Label'), body: t('self_doubt.step3Body'), kind: 'write', field: 'kinder_view', placeholder: t('self_doubt.step3Placeholder') },
      ]}
      finishLabel={t('self_doubt.finish')}
      doneText={t('self_doubt.done')}
    />
  );
}
