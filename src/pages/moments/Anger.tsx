import { Compass, Footprints, HeartHandshake, MessageCircle, PenLine, Scale } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Anger points at something that matters: name what was crossed, discharge it, vent safely, then choose a calm response. */
export default function Anger() {
  usePageMeta({ title: 'I am angry', description: 'When anger is high: name what was crossed, move it out of your body, say it privately first, then choose a calm next step.' });
  return (
    <GuidedStepsMoment
      momentId="anger" route="/moments/anger" resumeTitle="I am angry" toolType="anger_vent"
      headingPlain="When you are" headingEmphasis="angry"
      subtitle="Anger usually means something that matters to you was crossed."
      howItWorks="Naming what was crossed, letting the energy out safely and saying it privately first makes a calm response much easier."
      steps={[
        {
          icon: Scale, label: 'What was just crossed?', body: 'Pick any that fit. Anger usually points at a boundary or an expectation.', kind: 'choice', field: 'crossed',
          options: ['I was disrespected or not listened to', 'Something was unfair', 'Someone let me down', 'I am angry at myself'],
          optionTags: ['For not being listened to', 'For something unfair', 'For being let down', 'For anger at yourself'],
          optionKeywords: [['disrespect', 'ignored', 'not listened', 'talked over', 'rude', 'insulted', 'mocked'], ['unfair', 'unjust', 'blamed', 'not fair', 'cheated'], ['let me down', 'promised', 'didn\'t turn up', 'forgot', 'lied', 'betrayed'], ['myself', 'my fault', 'stupid', 'messed up', 'i should have']],
        },
        { icon: Footprints, label: 'Move it out of your body', body: 'Walk fast for a minute, push your palms hard against a wall, or squeeze a cushion as hard as you can for thirty seconds.', durationSeconds: 30 },
        { icon: PenLine, label: 'Say it here first', body: 'Write exactly what you want to say, as strongly as you feel it. It stays private. Nothing is sent.', kind: 'write', field: 'vent', placeholder: 'What I want to say is…' },
        { icon: Compass, label: 'What do you want to happen?', body: 'Choose the outcome you will still be glad about tomorrow.', kind: 'choice', field: 'next', options: ['Say it calmly later', 'Set a clear boundary', 'Get some space first', 'Let it go for today'], onlyFor: [0, 1, 2] },
        { icon: MessageCircle, label: 'Your one calm sentence', body: 'Write the first sentence you would say once you are calm. Start with "I", for example: "I felt ignored when…"', kind: 'write', field: 'calm_line', placeholder: 'I felt… when…', onlyFor: [0, 1, 2] },
        { icon: HeartHandshake, label: 'Talk to yourself like a coach', body: 'What would you say to a friend who made the same mistake? Say that to yourself, then name one thing you will do differently.', kind: 'write', field: 'coach', placeholder: 'It was a mistake, not who I am. Next time I will…', onlyFor: [3] },
      ]}
      finishLabel="I have my next step" doneText="Anger points to something that matters. You found a way to act on it."
    />
  );
}
